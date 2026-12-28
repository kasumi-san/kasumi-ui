# 版本发布脚本

`scripts/publish.py` 用于本地发布新版本：读取 `package.json` 当前版本号并递增补丁位，经用户二次确认后更新 `package.json` 与 `package-lock.json`、提交、打附注标签并推送，标签 `v*` 会触发 `.github/workflows/publish.yml` 发布 npm 包。

## 使用方式

```bash
python3 scripts/publish.py
```

## 执行流程

1. 读取 `package.json` 的 `version`，按 `X.Y.Z` 将补丁位加一，得到新标签 `v{新版本}`。
2. 检查工作区干净且新标签不存在，否则终止。
3. 提示 `确认版本号更新 v{旧版本} -> v{新版本} 吗?`，要求用户重新输入 `v{新版本}`，完全一致才继续。
4. 仅替换 `package.json` 顶层版本字段与 `package-lock.json` 中根包版本字段，保留原文件格式。
5. 提交 `[chore] 发布版本至 v{新版本}`，创建附注标签 `v{新版本}`。
6. 先推送当前分支 `git push origin HEAD`，再推送标签 `git push origin v{新版本}`。

## 失败处理与边界

- 输入不一致、工作区不干净或标签已存在时不会改动任何文件。
- 版本号必须是 `X.Y.Z` 纯数字格式，不包含预发布后缀。
- 分支推送失败时本地提交与标签保留，需修复后手动推送；标签推送失败时仅需重试 `git push origin v{新版本}`。
