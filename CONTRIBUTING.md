# 参与开发

欢迎通过 Issue 讨论场景、学习体验和功能建议，再提交 Pull Request。

## 开发流程

```bash
git switch main
git pull --ff-only
git switch -c feat/your-feature
npm start
```

修改完成后，在浏览器中检查有关的 3D 场景或交互，并运行：

```bash
npm run check
npm test
git add .
git commit -m "feat: describe your change"
git push -u origin feat/your-feature
```

然后在 GitHub 创建指向 `main` 的 Pull Request。没有仓库写权限时，先 Fork 到自己的账号，再从 Fork 提交 PR。

## 提交约定

提交信息建议使用 `feat:`、`fix:`、`docs:`、`chore:`，说明实际变化。每个提交聚焦一个目的。

- 页面与样式修改应检查桌面和窄屏布局。
- 场景修改应检查悬停、物体选取、旋转和动画。
- 词库或本地存储修改应考虑已有 `lexiroom-v1` 数据的兼容性。
- 第三方资源请保留许可信息；不提交 `.env`、凭据或个人词库备份。

## 发布版本

仓库维护者在 `main` 上更新 `package.json` 版本和 `CHANGELOG.md`，通过检查后创建标签，例如：

```bash
git tag -a v0.2.0 -m "Release v0.2.0"
git push origin v0.2.0
```

在 GitHub Releases 选择对应标签并填写发布说明，即可获得可追溯的版本。部署在线体验是单独一步。
