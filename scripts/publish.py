#!/usr/bin/env python3
"""发布新版本：递增补丁版本号、确认后更新包信息、提交并打标签推送。"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
PACKAGE_JSON = ROOT / "package.json"
PACKAGE_LOCK = ROOT / "package-lock.json"
VERSION_PATTERN = re.compile(r"^(\d+)\.(\d+)\.(\d+)$")


def run_git(*args: str) -> str:
    """执行 git 命令并返回标准输出。

    入参:
        args: 传给 git 的参数列表
    出参:
        str: 去除首尾空白的标准输出
    异常:
        RuntimeError: git 命令返回非零状态时抛出
    """
    result = subprocess.run(
        ["git", *args],
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if result.returncode != 0:
        detail = (result.stderr or result.stdout).strip()
        raise RuntimeError(f"git {' '.join(args)} 失败：{detail}")
    return result.stdout.strip()


def bump_patch(version: str) -> str:
    """将语义化版本号的补丁位加一。

    入参:
        version: 形如 1.2.3 的版本号
    出参:
        str: 递增补丁位后的新版本号
    异常:
        ValueError: 版本号不符合 X.Y.Z 格式时抛出
    """
    match = VERSION_PATTERN.match(version)
    if not match:
        raise ValueError(f"无法解析当前版本号：{version}")
    major, minor, patch = (int(part) for part in match.groups())
    return f"{major}.{minor}.{patch + 1}"


def ensure_clean_worktree() -> None:
    """要求工作区没有未提交的改动。

    入参:
        无
    出参:
        None
    异常:
        RuntimeError: 工作区存在未提交改动时抛出
    """
    status = run_git("status", "--porcelain")
    if status:
        raise RuntimeError("工作区存在未提交的改动，请先提交或清理后再发布")


def ensure_tag_absent(tag: str) -> None:
    """确认目标标签尚未存在。

    入参:
        tag: 待创建的标签名
    出参:
        None
    异常:
        RuntimeError: 标签已存在时抛出
    """
    existing = run_git("tag", "--list", tag)
    if existing:
        raise RuntimeError(f"标签 {tag} 已存在")


def replace_package_version(old_version: str, new_version: str) -> None:
    """只替换 package.json 顶层版本字段，保持原有格式。

    入参:
        old_version: 当前版本号
        new_version: 新版本号
    出参:
        None
    异常:
        RuntimeError: 未找到可替换的版本字段时抛出
    """
    text = PACKAGE_JSON.read_text(encoding="utf-8")
    pattern = re.compile(r'("version"\s*:\s*")' + re.escape(old_version) + r'(")')
    updated, count = pattern.subn(lambda m: m.group(1) + new_version + m.group(2), text, count=1)
    if count != 1:
        raise RuntimeError("未能在 package.json 中找到当前版本号字段")
    PACKAGE_JSON.write_text(updated, encoding="utf-8")


def replace_lock_version(package_name: str, old_version: str, new_version: str) -> bool:
    """同步更新 package-lock.json 中根包与顶层版本字段。

    入参:
        package_name: 包名
        old_version: 当前版本号
        new_version: 新版本号
    出参:
        bool: 文件内容是否发生变化
    异常:
        无
    """
    if not PACKAGE_LOCK.exists():
        return False
    text = PACKAGE_LOCK.read_text(encoding="utf-8")
    escaped_name = re.escape(json.dumps(package_name, ensure_ascii=False))
    escaped_old = re.escape(json.dumps(old_version, ensure_ascii=False))
    escaped_new = json.dumps(new_version, ensure_ascii=False)
    top_pattern = re.compile(
        r'("name"\s*:\s*' + escaped_name + r',\s*\n\s*"version"\s*:\s*)' + escaped_old
    )
    updated, top_count = top_pattern.subn(lambda m: m.group(1) + escaped_new, text, count=1)
    root_pattern = re.compile(
        r'("packages"\s*:\s*\{\s*\n\s*"":\s*\{\s*\n\s*"name"\s*:\s*'
        + escaped_name
        + r',\s*\n\s*"version"\s*:\s*)'
        + escaped_old
    )
    updated, root_count = root_pattern.subn(lambda m: m.group(1) + escaped_new, updated, count=1)
    if top_count != 1 or root_count != 1:
        raise RuntimeError("未能在 package-lock.json 中找到当前版本号字段")
    if updated == text:
        return False
    PACKAGE_LOCK.write_text(updated, encoding="utf-8")
    return True


def confirm_version(old_tag: str, new_tag: str) -> None:
    """请用户再次输入新版本号并校验完全一致。

    入参:
        old_tag: 带 v 前缀的当前标签
        new_tag: 带 v 前缀的新标签
    出参:
        None
    异常:
        RuntimeError: 输入不一致或读取失败时抛出
    """
    print(f"确认版本号更新 {old_tag} -> {new_tag} 吗?")
    try:
        typed = input(f"请重新输入新版本号 {new_tag} 以确认: ").strip()
    except EOFError as exc:
        raise RuntimeError("未读取到确认输入，已取消发布") from exc
    if typed != new_tag:
        raise RuntimeError(f"输入不一致（收到 {typed!r}），已取消发布")


def main() -> int:
    """执行发布流程。

    入参:
        无
    出参:
        int: 进程退出码，0 表示成功，1 表示失败
    """
    try:
        package = json.loads(PACKAGE_JSON.read_text(encoding="utf-8"))
        package_name = package["name"]
        old_version = package["version"]
        new_version = bump_patch(old_version)
        old_tag = f"v{old_version}"
        new_tag = f"v{new_version}"
        ensure_clean_worktree()
        ensure_tag_absent(new_tag)
        confirm_version(old_tag, new_tag)
        replace_package_version(old_version, new_version)
        lock_changed = replace_lock_version(package_name, old_version, new_version)
        staged_files = ["package.json"]
        if lock_changed:
            staged_files.append("package-lock.json")
        run_git("add", *staged_files)
        run_git("commit", "-m", f"[chore] 升级版本至 {new_version}", "-m", f"修改了 package.json 与 package-lock.json 的版本号为 {new_version}")
        run_git("tag", "-a", new_tag, "-m", new_tag)
        print(f"已提交版本更新并创建标签 {new_tag}，开始推送...")
    except (RuntimeError, ValueError, KeyError, json.JSONDecodeError) as exc:
        print(f"发布失败：{exc}", file=sys.stderr)
        return 1
    try:
        run_git("push", "origin", "HEAD")
    except RuntimeError as exc:
        print(f"推送分支失败：{exc}", file=sys.stderr)
        print(f"本地已完成版本提交与标签 {new_tag}，修复后请手动推送分支与标签。", file=sys.stderr)
        return 1
    try:
        run_git("push", "origin", new_tag)
    except RuntimeError as exc:
        print(f"推送标签 {new_tag} 失败：{exc}", file=sys.stderr)
        print(f"本地标签已存在，可执行 git push origin {new_tag} 重试。", file=sys.stderr)
        return 1
    print(f"发布完成：{old_tag} -> {new_tag}，已推送分支与标签，工作流将由标签触发。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
