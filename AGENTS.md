<!-- RDFZ lesson integration -->
# 本次接入说明

本候选保留 shared 模式，采用宿主身份约定的免构建静态发布：schoolData=true、bridge=false、useRuntime=false。

直接发布 honglou/public，以实际文件 lesson.html 为入口，附带 lesson、assets、data 三个专用资源目录。不发布源码、配置和说明文档。原入口引用的是可直接执行的普通 JavaScript；根 package.json 的 build 实际执行 TypeScript 检查及 Vite，生成 dist，但本配方不使用这条 React 包装层构建链，无需修改构建配置或新增依赖文件。

## 原有教学和存储行为

地图、院落、判词、翻页、检索及小游戏均保留原初始化和事件绑定。解锁、错题、还泪进度和反馈只保存在原 localStorage 键中，不上传、不宣称已同步，也不作为平台学生个人记录。反馈查看和导出仍是原有本机功能，没有教师业务后台。现有流程没有必须确认身份的数据提交、角色权限或模型调用，因此不添加登录按钮或登录拦截，不因身份未确认而阻塞匿名教学。

## 预留主动登录入口

新增的 honglou/public/lesson/identity.js 随 lesson 目录发布，当前页面不加载它。未来需要身份的业务可以从 lesson.html 的用户操作处理器中显式导入，例如：

```js
const auth = await import(new URL('./lesson/identity.js', window.location.href).href);
// 仅在用户主动点击登录或切换身份时调用：
auth.requestLogin();
```

requestLogin 在当前 frameElement 派发 rdfz:lesson-identity，一次调用派发一次。不得在启动、刷新、本机进度保存、身份读取完成或收到快照时调用；不要在同一操作上重复绑定调用。

读取或重新确认身份使用 await auth.readIdentity()；auth.getIdentity() 返回最近成功读取的 _identity 响应，未确认时为 null。调用方须根据平台实际响应中的学生身份判断是否可继续，不能将任意非空响应视为已登录。身份未确认时，需要身份的操作应调用 requestLogin 并停止本次操作，确认后由用户重新操作。读取失败只影响该身份业务，不影响原页面交互。

模块从自身发布 URL 解析课件挂载根下的 _identity，保留挂载前缀，不依赖入口地址末尾是否有斜杠。消息监听在任何异步身份读取前注册，同时检查父窗口来源和同源 origin。首次宿主快照触发重新读取；按字段值去重的重复快照不重复同步。学生、班级、分组变化或退出会立即清空缓存、取消旧请求，并通过版本检查丢弃旧响应，不刷新或重新导航 iframe。

未来业务应监听 window 上的 rdfz:lesson-session-invalidated，立即取消自己的旧请求并清理身份所属的内存状态，再重新确认身份。原 localStorage 是匿名本机记录，不应直接归属给新身份。新增按身份提交业务时，必须由服务端校验身份、权限及数据作用域；浏览器快照和本模块缓存不能作为授权依据。

## 模型与发布检查

仓库没有模型服务调用；“与人物说话”使用预置原文台词。未来若增加模型业务，应在有效服务端请求中使用 runtimeServices.chatCompletion({messages,maxTokens,timeoutMs,signal}) 并读取结果 content，或使用 chatCompletionStream；不能在静态浏览器模块中调用服务端 SDK，也不能复用已结束请求的身份。

已通过只读检查核对入口脚本和 113 项字面图片、数据资源引用，均存在。全文检索动态读取 data/hlm_text.b64，依赖现代浏览器的 DecompressionStream gzip 支持。入口和脚本没有跨 HTML 页面导航；院落、工具和返回操作均在当前文档内完成，反馈下载使用 Blob 地址。直接按 lesson.html 文件 URL 打开时，原相对资源路径保持有效。

未执行仓库脚本、安装依赖、构建或浏览器交互测试。新增模块的宿主消息、取消登录和身份切换行为仍需在宿主环境进行交互测试。
