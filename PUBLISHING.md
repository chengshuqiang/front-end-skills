# 发布到 npmjs

本仓库发布两个包，必须按顺序、按同一版本发布：

| 包 | 目录 | 内容 |
| --- | --- | --- |
| `@csqcsq/skills` | `packages/registry` | 12 个 skill 源文件与 `index.json` |
| `@csqcsq/copy-skills-cli` | `packages/cli` | `fes` / `frontend-skills` 命令，依赖 `@csqcsq/skills` 同版本，内嵌 assets（skill 与规范副本） |

## 一、发布前检查

### 1. 登录状态

```bash
npm whoami          # 应输出 csqcsq；报 E401 说明凭证失效，需要重新登录
npm login --auth-type=web
```

`npm login` 会打印 `Login at: https://www.npmjs.com/login?next=/login/cli/...`，在浏览器点 Authorize，等终端出现 `Logged in as <账号>` 才算完成。

### 2. 账号 2FA 模式

npm 的两种模式对发布的影响完全不同：

| 模式 | 发布行为 |
| --- | --- |
| `Authorization only`（仅授权） | 登录需要验证码，**发布不需要**，可脚本化 |
| `Authorization and writes`（授权与写入） | **每次发布都要再输入一次验证码** |

发布被 403 且文案为 `Two-factor authentication or granular access token with bypass 2fa enabled is required` 时，就是模式为「授权与写入」而请求没带验证码。可选处理：

- 到 <https://www.npmjs.com/settings/csqcsq/profile> 改为 `Authorization only`；
- 或在使用到的命令上加 `--otp=<6 位验证码>`，验证码必须是认证器 App 生成的 **6 位** TOTP，邮件收到的 8 位码在 CLI 发布中不被接受。

### 3. 版本号

线上已存在的版本不能重复发布（报 `cannot publish over the previously published versions`）。内容有改动就先升版本，两个包保持同版本：

```bash
cd packages/registry && npm version patch --no-git-tag-version
cd packages/cli && npm version patch --no-git-tag-version
```

`packages/cli` 依赖写的是 `"@csqcsq/skills": "workspace:*"`，打包时会自动改写为具体版本号，因此必须用 `pnpm pack` 打包后发布 tarball。

### 4. 构建与校验

```bash
pnpm build       # 校验 registry 结构 → 生成 index.json → 同步 assets 到 CLI → 编译
pnpm typecheck
pnpm test
```

`pnpm build` 失败时不要发布：assets 未同步会导致 CLI 内置的 skill 是旧版本。

## 二、发布

### 方式 A：交互式发布（推荐，逐条执行）

每条命令等提示出现再继续，不要一次粘贴多行——`npm login` 的 `Press ENTER` 提示会吞掉后续命令。

```bash
# 1. 先发依赖包
cd packages/registry
npm publish --access public

# 2. 再发 CLI
cd ../cli
pnpm pack
npm publish csqcsq-copy-skills-cli-<版本>.tgz --access public

# 3. 清理打包产物
del csqcsq-copy-skills-cli-<版本>.tgz
```

发布成功会输出 `+ @csqcsq/skills@<版本>` / `+ @csqcsq/copy-skills-cli@<版本>`。

### 方式 B：使用 Automation Token（适合无人值守）

1. 在 <https://www.npmjs.com/settings/csqcsq/tokens> 新建 token，权限 `Read and write`，作用域选 `@csqcsq`，并勾选 `Bypass 2FA`；
2. 把 token 写到仓库外的临时 `.npmrc`，用完立即删除，不要提交：

```ini
registry=https://registry.npmjs.org/
//registry.npmjs.org/:_authToken=<token>
```

3. 发布时指定该配置：

```bash
npm publish --access public --userconfig <临时配置路径>
```

注意 npm 正在限制「绕过 2FA 的 token」用于直接发布，此类 token 可能随时失效；失效时回到方式 A。

## 三、发布后验证

npm 返回成功只代表已接单，文档与 tarball 需要传播，通常 3～5 分钟内 `npm view` 与安装会拿到旧版本或 404。

```bash
npm view @csqcsq/skills version
npm view @csqcsq/copy-skills-cli version
npm i -g @csqcsq/copy-skills-cli --prefix <临时目录>
<临时目录>/fes --version
```

安装后还可以确认 `node_modules/@csqcsq/copy-skills-cli/assets/rules` 里的规范文件名与仓库 `rules/` 一致。

## 四、常见错误对照

| 现象 | 根因 | 处理 |
| --- | --- | --- |
| `403 ... Two-factor authentication or granular access token with bypass 2fa enabled is required` | 账号为「授权与写入」模式，请求未带 6 位 OTP | 改 `Authorization only`，或加 `--otp=<6 位>` |
| `E401 Unable to authenticate` | `.npmrc` 中的 token 被撤销或过期 | 重新 `npm login`，或换新 token |
| `E404 Not Found - PUT` | 凭证无效时未认证请求会被当成 404，容易被误判为包名不存在 | 先用 `npm whoami` 确认登录态 |
| 发布成功但 `npm view` / `npm i` 404 | registry 传播延迟 | 等 3～5 分钟再用 `?x=随机数` 绕过 CDN 缓存复查 |
| `cannot publish over the previously published versions` | 版本号未更新 | `npm version patch` 后重新构建 |
| 安装后报依赖 `workspace:*` 无法解析 | 用 `npm pack` 打包，未改写 workspace 协议 | 改用 `pnpm pack` |
| `No package found with name '@csqcsq/...' in workspace` | 根 `package.json` 的 `--filter` 与包名不一致 | 同步 `skills` / `skills:list` 脚本里的 filter |

## 五、撤销与标记

```bash
# 标记某个版本不推荐使用（推荐做法，保留历史）
npm deprecate @csqcsq/skills@<版本> "该版本存在缺陷，请升级到 <新版本>"

# 彻底撤销（72 小时内且无其他包依赖时才允许）
npm unpublish @csqcsq/skills@<版本>
```

已发布的 token 建议在验证完成后于 npm 页面 Revoke，避免长期有效凭证留在本机。
