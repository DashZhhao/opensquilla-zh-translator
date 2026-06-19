/**
 * OpenSquilla Web UI — 简体中文运行时翻译 (zh-CN runtime translator)
 *
 * 不修改 OpenSquilla 已存在的任何文件。仅在 index.html 末尾多一个
 * <script> 标签引用本文件。升级 OpenSquilla 时只需在升级后重新在
 * index.html 加回那一行 <script> 标签。
 *
 * 工作流程：
 *   1. TreeWalker 扫描所有文本节点
 *   2. 文本精确匹配 DICT 键 → 替换成中文
 *   3. 长文本若以 DICT 键 + 分隔符开头（"Ready, ..."）→ 翻译前缀并保留后缀
 *   4. MutationObserver 监听新增节点 / 文本 / title/placeholder/aria-label
 *   5. 跳过代码块、聊天消息、用户输入框等用户内容
 */

(function () {
  'use strict';
  if (window.__OSQ_ZH_CN_LOADED__) return;
  window.__OSQ_ZH_CN_LOADED__ = true;

  // ---- 翻译字典 ------------------------------------------------------------
  // 字典键必须完全匹配 trim 后的文本（不区分大小写只在 lookupByPrefix 阶段做前缀匹配）
  // 顺序：核心 chrome → 通用短语 → 各 view 专用
  const DICT = Object.freeze({
    // -- 品牌 / 标题 --
    'OpenSquilla Control': 'OpenSquilla 控制台',
    'OpenSquilla': 'OpenSquilla',

    // -- 侧边栏导航 --
    'Chat': '聊天',
    'Control': '控制',
    'Settings': '设置',
    'Overview': '概览',
    'Health': '健康检查',
    'Channels': '渠道',
    'Skills': '技能',
    'Sessions': '会话',
    'Agents': '智能体',
    'Usage': '用量',
    'Cron': '定时任务',
    'Config': '配置',
    'Logs': '日志',
    'Approvals': '审批',

    // -- topbar / 通用 chrome --
    'Toggle menu': '切换菜单',
    'Toggle theme': '切换主题',
    'Disconnected': '已断开',
    'Connecting': '连接中',
    'Connected': '已连接',
    'disconnected': '已断开',
    'connecting': '连接中',
    'connected': '已连接',
    'unknown': '未知',
    'Approval required': '需要审批',
    'Open approvals': '打开审批',

    // -- 通用按钮 / 动作 --
    'Refresh': '刷新',
    'Save': '保存',
    'Save changes': '保存更改',
    'Cancel': '取消',
    'Confirm': '确认',
    'Confirm action': '确认操作',
    'Delete': '删除',
    'Edit': '编辑',
    'Add': '添加',
    'Create': '创建',
    'Close': '关闭',
    'Back': '返回',
    'Next': '下一步',
    'Prev': '上一步',
    'Submit': '提交',
    'Send': '发送',
    'Stop': '停止',
    'Stop generating': '停止生成',
    'Regenerate': '重新生成',
    'Copy': '复制',
    'Copied': '已复制',
    'Copy command': '复制命令',
    'Copy failed': '复制失败',
    'Copy failed:': '复制失败：',
    'Copied command': '已复制命令',
    'Test': '测试',
    'Enable': '启用',
    'Disable': '禁用',
    'Pause': '暂停',
    'Resume': '恢复',
    'Open chat': '打开聊天',
    'Open': '打开',
    'View': '查看',
    'Manage': '管理',
    'Customize': '自定义',
    'Customize…': '自定义…',
    'Discard': '放弃修改',
    'Discard unsaved changes?': '放弃未保存的修改？',
    'You have unsaved edits. Closing now will lose them.': '你有未保存的修改。现在关闭将丢失这些修改。',
    'Nothing to save': '没有需要保存的内容',
    'Loading…': '加载中…',
    'Loading': '加载中',
    'Optional': '可选',
    'optional': '可选',
    'Required': '必填',
    'Yes': '是',
    'Never': '从不',
    'Never mind': '算了',
    'Always': '总是',
    'Show': '显示',
    'Hide': '隐藏',
    'Apply': '应用',
    'Reload': '重新加载',
    'Clear': '清空',
    'Retry': '重试',
    'Reset': '重置',
    'Continue': '继续',
    'Skip': '跳过',
    'Skip this step': '跳过此步',
    'Read more': '阅读更多',
    'View all': '查看全部',
    'View all →': '查看全部 →',
    'view all →': '查看全部 →',
    'Export': '导出',
    'Import': '导入',
    'Download': '下载',
    'Upload': '上传',
    'Drop': '丢弃',
    'Dismiss': '忽略',
    'Save changes •': '保存更改 •',
    'Optional (more to come)': '可选（更多即将推出）',

    // -- 通用占位符 --
    'Type a message…': '输入消息…',
    'Type a message': '输入消息',
    'Send a message...': '发送消息…',
    'Send a message': '发送消息',
    'Search…': '搜索…',
    'Search': '搜索',
    'Filter…': '筛选…',
    'Filter': '筛选',
    'ws://…': 'ws://…',
    '—': '—', // em dash，保留

    // -- 通用状态 / 标签 --
    'Ready': '就绪',
    'Degraded': '降级运行',
    'Ready with warnings': '就绪（有警告）',
    'Action required': '需要处理',
    'Unavailable': '不可用',
    'Unknown': '未知',
    'unavailable': '不可用',
    'Running': '运行中',
    'running': '运行中',
    'Completed': '已完成',
    'Failed': '失败',
    'Aborted by operator': '已由操作员中止',
    'Timed out': '已超时',
    'Interrupted': '已中断',
    'Cancelled': '已取消',
    'Queued': '已排队',
    'Waiting for approval': '等待审批',
    'Needs action': '需要处理',
    'Degraded capabilities': '降级的能力',
    'Optional setup': '可选设置',
    'Ready checks': '就绪检查',
    'Reference steps': '参考步骤',
    'Recovery steps': '恢复步骤',
    'Optional setup steps': '可选设置步骤',
    'No findings returned.': '未返回结果。',
    'Loading health report': '正在加载健康报告',
    'Health report unavailable': '健康报告不可用',
    'Health report loaded': '健康报告已加载',
    'Gateway health report unavailable': '网关健康报告不可用',
    'Checking readiness': '正在检查就绪状态',
    'Recovery requires restart': '恢复需要重启',
    'Diagnostics incomplete': '诊断未完成',
    'Repair pending': '等待修复',
    'Config mismatch': '配置不一致',
    'Blocks readiness': '阻塞就绪',
    'Reference': '参考',
    'doctor.status': '健康检查状态',
    'view details': '查看详情',
    'open health': '打开健康检查',
    'manage agents →': '管理智能体 →',
    'Listening for events…': '正在监听事件…',
    '0 events': '0 个事件',
    '1 event': '1 个事件',
    ' events': ' 个事件',
    'No data': '无数据',
    'No matches': '无匹配项',
    'No sessions yet — open chat to start your first one.': '尚无会话 — 打开聊天开始你的第一次对话。',
    'No agents configured.': '未配置智能体。',
    'Use the form above to add one. The default': '使用上方表单添加一个。默认的',
    'agent is always available.': '智能体始终可用。',

    // -- 概览页 --
    'Live status, recent sessions, and the live event stream.': '实时状态、最近会话以及实时事件流。',
    'Total tokens': '总 Token 数',
    'Total sessions': '总会话数',
    'Provider': '提供商',
    'Uptime': '运行时间',
    'WebSocket URL': 'WebSocket 地址',
    'Token': '令牌',
    'Connect': '连接',
    'Disconnect': '断开',
    'Recent activity': '最近活动',
    'Connection': '连接',
    'Gateway': '网关',
    'Live': '实时',
    'Event stream': '事件流',
    'Refresh health report': '刷新健康报告',
    'Control · Overview': '控制 · 概览',
    'Control · Health': '控制 · 健康检查',
    'Control · Agents': '控制 · 智能体',
    'Control · Skills': '控制 · 技能',
    'Control · Sessions': '控制 · 会话',
    'Control · Channels': '控制 · 渠道',
    'Control · Cron': '控制 · 定时任务',
    'Control · Usage': '控制 · 用量',
    'Control · Config': '控制 · 配置',
    'Control · Setup': '控制 · 设置',
    'Control · Approvals': '控制 · 审批',
    'Control · Logs': '控制 · 日志',
    'Bypass approvals': '绕过审批',
    'Bypass approval prompts while keeping sensitive-path checks': '绕过审批提示但保留敏感路径检查',
    'meta-skill': '元技能',
    'meta-skill-creator': '元技能创建器',
    'Meta-Skills': '元技能',
    'Onboarding': '入门设置',
    'Bypass': '绕过',
    'BYPASS': '绕过',
    'FULL': '完全',
    'Session BYPASS': '会话绕过',
    'Session FULL': '会话完全',
    'Global BYPASS': '全局绕过',
    'Global FULL': '全局完全',
    'Sandbox': '沙箱',
    'Awaiting first run': '等待首次运行',

    // -- 智能体页 --
    'Custom personalities and skill sets you can chat with.': '可以与之聊天的自定义人设和技能组合。',
    'Agent ID': '智能体 ID',
    'e.g. data-analyst': '例如：data-analyst',
    'Use as starting point for a new agent': '作为新智能体的起点',
    'View agent': '查看智能体',
    'Display name': '显示名称',
    'Display name (optional)': '显示名称（可选）',
    '(optional)': '（可选）',
    '(required)': '（必填）',
    '(default: ': '（默认：',
    'Defaults to ID': '默认为 ID',
    'Description': '描述',
    'A short one-liner': '一句话简介',
    'Configured agents': '已配置的智能体',
    'Total agents': '智能体总数',
    'Models in use': '在用模型',
    'Tools wired': '已连接工具',
    'built-in': '内置',
    'builtin': '内置',
    'custom': '自定义',
    'distinct models': '不同模型数',
    'unset': '未设置',
    'across all agents': '跨所有智能体',
    'Edit agent:': '编辑智能体：',
    'Agent:': '智能体：',
    'Created agents inherit the global default model. Click a card to view or edit details.': '新建的智能体将继承全局默认模型。点击卡片可查看或编辑详情。',
    'Agent created:': '智能体已创建：',
    'Agent updated:': '智能体已更新：',
    'Agent deleted:': '智能体已删除：',
    'Agent "': '智能体 "',
    '" already exists': '" 已存在',
    '" not found': '" 不存在',
    '" no longer exists.': '" 已不存在。',
    '" is a built-in agent and cannot be modified.': '" 是内置智能体，无法修改。',
    'Tweak the ID, then click Add to create your copy': '修改 ID 后点击「添加」以创建你的副本',
    'Tools': '工具',
    'Skills': '技能',
    'Model': '模型',
    'Inherited model': '继承的模型',
    'System prompt': '系统提示',
    'Stored in config — runtime currently sources from agent SOUL.md instead.': '已存于配置中 — 运行时会改为从智能体的 SOUL.md 读取。',
    'Identity': '身份',
    'Capabilities · Advanced': '能力 · 高级',
    'Tools (comma-separated)': '工具（逗号分隔）',
    'Leave blank to inherit defaults': '留空则继承默认值',
    'Workspace': '工作区',
    'Leave blank to use the default path': '留空则使用默认路径',
    'Agent dir': '智能体目录',
    'Enabled': '已启用',
    'Failed to load status:': '加载状态失败：',
    'Failed to load agents:': '加载智能体失败：',
    'Failed to create agent:': '创建智能体失败：',
    'Failed to save:': '保存失败：',
    'Failed to delete agent:': '删除智能体失败：',
    'Delete agent': '删除智能体',
    'Delete agent "': '删除智能体 "',
    '? Existing chats with this agent will keep working but become unmanaged.': '"？与此智能体的现有聊天将继续工作，但变为未托管状态。',
    ' (copy)': '（副本）',

    // -- 健康检查页 --
    'Readiness': '就绪度',
    'Checking': '检查中',
    'Waiting for doctor.status': '正在等待 doctor.status',
    'Needs action': '需要处理',
    'No data yet': '暂无数据',
    'open · completed · failed/timed out · aborted': '运行中 · 已完成 · 失败/超时 · 已中止',
    'Memory ready': '记忆就绪',
    'Router ready': '路由器就绪',
    'Memory embeddings ready': '记忆嵌入就绪',
    'Search provider ready': '搜索供应商就绪',
    'Memory backend reported a healthy status.': '记忆后端报告了健康状态。',
    'router is active with': '路由器已激活，配置：',
    'router is active with ': '路由器已激活，配置：',
    ' profile.': '配置。',
    'openai profile': 'openai 配置',
    'local embeddings are selected for memory retrieval.': '已选择本地嵌入用于记忆检索。',
    'is configured and buildable.': '已配置且可构建。',
    'reported a healthy status.': '报告了健康状态。',
    'embeddings backend reported a healthy status.': '嵌入后端报告了健康状态。',
    'Audio capability not yet wired into health checks.': '音频能力尚未接入健康检查。',
    'Image capability not yet wired into health checks.': '图像能力尚未接入健康检查。',
    'Memory backend not configured.': '记忆后端未配置。',
    'No local memory SQLite file at': '以下位置无本地记忆 SQLite 文件：',
    'Local memory backend not configured.': '本地记忆后端未配置。',
    'Local embeddings ready.': '本地嵌入已就绪。',
    'ONNX runtime missing — memory retrieval falls back to keyword search.': 'ONNX 运行时缺失 — 记忆检索回退到关键词搜索。',
    'Image capability not configured.': '图像能力未配置。',
    'Voice audio capability not configured.': '语音音频能力未配置。',
    'Sandbox not configured.': '沙箱未配置。',
    'Risk grading missing — tool actions cannot be approved.': '风险分级缺失 — 工具操作无法被审批。',
    'Provider not configured.': '供应商未配置。',
    'Provider model missing — chat cannot start.': '供应商模型缺失 — 聊天无法启动。',
    'No channels configured.': '未配置渠道。',
    'On-disk config does not match the running gateway.': '磁盘上的配置与运行中的网关不匹配。',
    'Diagnostics is off — readiness signals are unavailable.': '诊断关闭 — 就绪信号不可用。',
    'Gateway health report unavailable': '网关健康报告不可用',
    'Cannot load doctor.status from': '无法从以下地址加载 doctor.status：',

    // -- 证据键（来自 doctor.status 后端） --
    'Backend': '后端',
    'Rollout Phase': '发布阶段',
    'Profile': '配置',
    'Default Tier': '默认层级',
    'Runtime Valid': '运行时有效',
    'Requested Provider': '请求的供应商',
    'Effective Provider': '实际供应商',
    'Retrieval Mode': '检索模式',
    'Active Provider': '当前供应商',
    'Runtime Supported': '运行时支持',
    'Requires Api Key': '需要 API 密钥',
    'Api Key Env': 'API 密钥环境变量',
    'Api Key Configured': 'API 密钥已配置',
    'Api Key': 'API 密钥',
    'Channel Count': '渠道数',
    'On Disk': '磁盘上',
    'true': '✓',
    'false': '✗',
    'auto': '自动',
    'local': '本地',
    'hybrid': '混合',
    'full': '完全',
    'ok': '正常',
    'Ondisk Path': '磁盘路径',
    'Ondisk Source': '磁盘来源',
    'Live Path': '运行路径',
    'Gateway Path': '网关路径',
    'Configured Path': '配置路径',
    'Live Config': '运行配置',
    'On Disk Config': '磁盘配置',
    'Ondisk Matches': '磁盘匹配',
    'Live Differs': '运行差异',
    'State': '状态',
    'Enabled': '已启用',
    'Ready': '就绪',
    'Auth': '认证',
    'Mode': '模式',
    'Token': '令牌',
    'Stable Path': '稳定路径',
    'memory': '记忆',
    'router': '路由器',
    'search': '搜索',
    'logs': '日志',
    'memory_embedding': '记忆嵌入',
    'gateway': '网关',
    'channels': '渠道',
    'image': '图像',
    'audio': '音频',
    'system': '系统',
    'voice': '语音',
    'tts': 'TTS',
    'asr': '语音识别',
    'tooling': '工具',
    'open': '运行中',
    'completed': '已完成',
    'failed/timed out': '失败/超时',
    'aborted': '已中止',
    'Gateway': '网关',
    'Config': '配置',
    'Requested config': '请求的配置',
    'Agent': '智能体',
    'Health report context': '健康报告上下文',
    'Cannot load doctor.status from': '无法从以下地址加载 doctor.status：',
    'Inspect remote gateway': '检查远程网关',
    'Repair remote deployment': '修复远程部署',
    'Start or repair the remote OpenSquilla gateway deployment, then refresh health.': '启动或修复远程 OpenSquilla 网关部署，然后刷新健康检查。',
    'Run local doctor': '运行本地 doctor',
    'Checks local config and onboarding before restarting the gateway.': '重启网关前检查本地配置和入门设置。',
    'Start local gateway': '启动本地网关',
    'Inspect local gateway': '检查本地网关',
    'Finding': '检查项',
    'Finding evidence': '检查项证据',
    'Static-safety reasons': '静态安全原因',
    'Static-safety profile': '静态安全配置',
    'no manifest': '无清单',
    'all set': '全部就绪',
    'awaiting deps': '等待依赖',
    'install-ready': '可安装',
    'none ready': '无就绪项',
    'awaiting review': '等待审核',
    'no deps declared': '未声明依赖',
    'Fix these first to make OpenSquilla ready.': '优先处理这些项以使 OpenSquilla 就绪。',
    'OpenSquilla can run, but these capabilities need attention.': 'OpenSquilla 可以运行，但这些能力需要关注。',
    'These improve capability or posture but do not block readiness.': '这些会改善能力或安全态势，但不会阻塞就绪。',
    'These surfaces are already working.': '这些表面已经在工作。',
    'No channels are configured.': '未配置渠道。',
    'No channels are configured': '未配置渠道。',
    'No channel entrypoints are configured. OpenSquilla can run locally, but external chat surfaces are unavailable.': '未配置渠道入口。OpenSquilla 可以在本地运行，但外部聊天表面不可用。',
    'Channel Count:': '渠道数：',
    'optional setup items': '个可选设置项',
    'required setup items': '个必需设置项',
    ' setup items': '个设置项',
    ' setup item': '个设置项',
    'across all sessions': '跨所有会话',
    'across all models': '跨所有模型',
    'across all agents': '跨所有智能体',
    'matching sessions': '匹配的会话',
    'all sessions': '全部会话',
    'All sessions': '全部会话',
    'Session history, current task activity, and agent runs — open one to chat, or clean up old state.': '会话历史、当前任务活动和智能体运行 — 打开一个开始聊天，或清理旧状态。',
    'Sessions appear here as soon as you chat with an agent or schedule a cron job.': '当你与智能体对话或调度 Cron 作业时，会话会立即显示在此。',
    'Start one and pick up the conversation any time.': '开启一个，随时继续对话。',

    // -- 技能页 --
    'Composable agent capabilities: bundled OpenSquilla skills plus local managed, personal, project, and workspace packs.': '可组合的智能体能力：内置的 OpenSquilla 技能以及本地的已管理、个人、项目、工作区技能包。',
    'Filter skills…': '筛选技能…',
    'Installed': '已安装',
    'Community': '社区',
    'Search community skills...': '搜索社区技能…',
    'Install GitHub URL': '安装 GitHub URL',
    'Search ClawHub skills to browse and install.': '搜索 ClawHub 技能以浏览和安装。',
    'Paste a GitHub skill URL above for direct install.': '在上方粘贴 GitHub 技能 URL 以直接安装。',
    'All skills': '全部技能',
    'Needs setup': '需要设置',
    'Not declared': '未声明',
    'Pending Proposals': '待定提案',
    'Auto-Propose Settings': '自动提议设置',
    'Scheduled (cron)': '定时（Cron）',
    'After memory consolidation (dream)': '记忆整合后（梦境）',
    'Auto-enable gated proposals': '自动启用通过门控的提案',
    'Auto-enable risk ceiling': '自动启用风险上限',
    'Low': '低',
    'Medium': '中',
    'High': '高',
    'Auto-Enabled Meta-Skills': '已自动启用的元技能',
    'Meta-Skills': '元技能',
    'Composed workflows that drive a DAG of sub-skills.': '由子技能 DAG 驱动的工作流组合。',
    'Workspace skills are local to the active workspace.': '工作区技能仅对当前工作区可见。',
    'Bundled skills ship with OpenSquilla.': '内置技能随 OpenSquilla 一起发布。',
    'Managed skills are locally installed into OpenSquilla state.': '已管理技能是本地安装到 OpenSquilla 状态中的。',
    'Personal skills are local user installs, not bundled.': '个人技能是本地用户安装，不随包发布。',
    'Project skills are local to the current project.': '项目技能仅对当前项目可见。',
    'Extra skills come from configured local directories.': '额外技能来自已配置的本地目录。',
    'Configured local skill directory.': '已配置的本地技能目录。',
    'Auto-generated by': '由...自动生成',
    '[auto]': '[自动]',
    'auto-enable:': '自动启用：',
    'validation profile': '校验配置',
    'chain hash': '链哈希',
    'proposal id': '提案 ID',
    'Accept': '接受',
    'Reject': '拒绝',
    'Force accept proposal?': '强制接受提案？',
    'Accept anyway?': '仍然接受？',
    'Force accept': '强制接受',
    'Reject proposal?': '拒绝提案？',
    'Reject proposal': '拒绝提案',
    'Reject and delete proposal': '拒绝并删除提案',
    'Disable auto-enabled skill?': '禁用已自动启用的技能？',
    'Disable skill': '禁用技能',
    'Sub-skills used by this meta-skill': '此元技能使用的子技能',
    'uses': '使用',
    'META': '元',
    'SOP': '流程',
    'ready': '就绪',
    'needs setup': '需要设置',
    'missing skill': '缺少技能',
    'no deps declared': '未声明依赖',
    'No declared dependencies': '未声明依赖',
    'Requirements': '依赖要求',
    '✓ ready': '✓ 就绪',
    'needs deps': '需要依赖',
    'binary': '可执行文件',
    'env var': '环境变量',
    'Missing': '缺少',
    'Install': '安装',
    'Install via': '安装方式',
    'Homepage ↗': '主页 ↗',
    'Remove': '移除',
    'Composition (': '组合（',
    'sub-skills)': '个子技能）',
    'Triggers': '触发词',
    'Searching ClawHub...': '正在搜索 ClawHub…',
    'No results for': '未找到',
    'Try a different query.': '请换个关键词。',
    'Name': '名称',
    'Description': '描述',
    'Source': '来源',
    'Trust': '信任度',
    '✓ Installed': '✓ 已安装',
    'Searching…': '搜索中…',
    'Settings update failed:': '设置更新失败：',
    'Show failed:': '显示失败：',
    'Accept failed:': '接受失败：',
    'Reject failed:': '拒绝失败：',
    'Disable failed:': '禁用失败：',
    'Failed to load skills:': '加载技能失败：',
    'Referenced skills': '引用的技能',
    'Risk': '风险',
    'Status': '状态',
    'Reason': '原因',
    'No auto-enable decision recorded.': '未记录自动启用决策。',
    'none': '无',
    'gates ✓': '门控 ✓',
    'gates ✗': '门控 ✗',
    'enabled': '已启用',
    'risk:': '风险：',
    'Sub-skill': '子技能',

    // -- 会话页 --
    'Search session keys…': '搜索会话标识…',
    'New session': '新建会话',
    'selected': '已选',
    'Delete selected': '删除所选',
    'Sessions with queued or running tasks': '有排队或运行中任务的会话',
    'Executing': '执行中',
    'tasks queued/running': '个任务排队/运行中',
    'none executing': '无执行中',
    'Messages': '消息',
    'Session key': '会话标识',
    'Status': '状态',
    'Msgs': '消息数',
    'Modified': '修改时间',
    'ascending': '升序',
    'descending': '降序',
    'None': '无',
    'Matching sessions': '匹配的会话',
    'No sessions match your search. Try a different query, or clear it to see everything.': '没有匹配搜索的会话。请换个关键词，或清空以查看全部。',
    'No sessions yet.': '尚无会话。',
    'Sessions appear here as soon as you chat with an agent or schedule a cron job. Start one and pick up the conversation any time.': '当你与智能体对话或调度 Cron 作业时，会话会立即显示在此。开启一个，随时继续。',
    'Start a new session': '开启一个新会话',
    'Previous page': '上一页',
    'Next page': '下一页',
    'total': '共',
    'Delete sessions': '删除会话',
    'session? This cannot be undone.': '个会话？此操作不可撤销。',
    'Delete all': '全部删除',
    'Delete session': '删除会话',
    'The transcript will not be flushed to disk; use /reset first if you want a backup.': '对话记录不会刷盘；如需备份请先用 /reset。',
    'Copied session key': '已复制会话标识',
    'Copy failed': '复制失败',
    'Failed to load sessions:': '加载会话失败：',
    'session': '个会话',
    'sessions': '个会话',
    'Bulk delete failed:': '批量删除失败：',
    'Delete failed:': '删除失败：',
    'Session deleted': '会话已删除',
    'Start a new chat': '开启新聊天',
    'Pick an agent or type a new ID to create it.': '选择一个智能体或输入新 ID 以创建。',
    'Start chat': '开始聊天',
    'Pick an agent or type a new ID': '选择一个智能体或输入新 ID',
    'No agents — type to create one': '无智能体 — 输入以创建',
    '↵ Create new agent': '↵ 新建智能体',
    'Creating…': '创建中…',
    'Starting…': '启动中…',
    'Created agent': '已创建智能体',
    'and started chat': '并已开启聊天',
    'Session created': '会话已创建',
    'Failed to start chat:': '开启聊天失败：',
    'This connection does not have permission to create agents.': '当前连接无权创建智能体。',
    "doesn't exist. Type a new ID and pick": '不存在。请输入新 ID 并选择',
    'from the dropdown.': '（在下拉中）。',
    'already exists — pick it from the list instead.': '已存在 — 请从列表中选择。',
    'Task queued': '任务已排队',
    'Task running': '任务运行中',
    'Last task failed': '上次任务失败',
    'Last task timed out': '上次任务超时',
    'Last task cancelled': '上次任务已取消',
    "is no longer registered": '已不再注册',
    '⚠ Orphaned': '⚠ 已孤立',

    // -- 渠道页 --
    'Runtime status for configured channels. Use guided setup or CLI to add and change channel configuration.': '已配置渠道的运行状态。使用引导式设置或 CLI 添加和修改渠道配置。',
    'Total channels': '渠道总数',
    'Connected': '已连接',
    'Inactive': '闲置',
    'Restart attempts': '重启尝试',
    'live': '在线',
    'all idle': '全部闲置',
    'no inactive channels': '无闲置渠道',
    'configured but idle': '已配置但闲置',
    'since gateway start': '（自网关启动以来）',
    'need attention': '需要关注',
    'Configured channels': '已配置渠道',
    'Adapter config': '适配器配置',
    'Disabled in config — gateway restart required after re-enabling. Run `opensquilla onboard configure channels` to change.': '已在配置中禁用 — 重新启用后需重启网关。运行 `opensquilla onboard configure channels` 进行修改。',
    'Adapter is dead. Inspect gateway logs, then': '适配器已停止。请检查网关日志，然后',
    'Adapter is live in the current gateway process.': '适配器在当前网关进程中在线。',
    'Adapter is restarting after dispatch errors.': '适配器正在因调度错误而重启。',
    'Adapter exhausted its retry budget. Try': '适配器已用尽重试预算。请尝试',
    'Configured on disk but not active in this gateway process — restart the gateway to load it.': '已写入磁盘但未在当前网关进程中激活 — 重启网关以加载。',
    'No configured channels.': '未配置渠道。',
    'Channel provisioning stays in guided setup and the CLI so credentials, dependency extras, webhook URLs, and restart requirements stay explicit.': '渠道配置保持在引导式设置和 CLI 中进行，确保凭据、依赖扩展、Webhook 地址和重启要求明确。',
    'Guided setup': '引导式设置',
    'Failed to load channels:': '加载渠道失败：',

    // -- 审批页 --
    'Tool execution gate — keep risky actions paused until you say go.': '工具执行闸门 — 让有风险的操作保持暂停，等你放行。',
    'Pending': '待处理',
    'Strategy': '策略',
    'Effective execution mode': '当前生效的执行模式',
    'awaiting decision': '等待决定',
    'all clear': '全部已清空',
    'Ask every time': '每次询问',
    'Every risky tool execution opens an approval prompt.': '每次有风险的工具执行都会弹出审批提示。',
    'Auto approve': '自动批准',
    'All tool executions are automatically approved.': '所有工具执行都会被自动批准。',
    'Auto deny': '自动拒绝',
    'All tool executions are automatically denied.': '所有工具执行都会被自动拒绝。',
    'How approvals are handled': '审批处理方式',
    'Approval strategy': '审批策略',
    'No pending approvals.': '无待处理审批。',
    'When an agent reaches a risky tool call, it will appear here for your sign-off.': '当智能体执行有风险的工具调用时，会显示在此等待你确认。',
    'Pending requests': '待处理请求',
    'Command': '命令',
    'Details': '详情',
    'Approve once': '本次批准',
    'Always allow this type': '始终允许此类',
    'Deny': '拒绝',
    'Approval prompts': '弹出审批提示',
    'Risky tool calls will open approval prompts.': '有风险的工具调用会弹出审批提示。',
    'Session': '会话',
    'BYPASS': '绕过',
    ' FULL': ' 完全',
    'Approval prompts are currently bypassed for this browser chat session.': '当前浏览器聊天会话已绕过审批提示。',
    'Approval prompts are currently bypassed by the global permission mode.': '全局权限模式已绕过审批提示。',
    'Approval and sensitive-path prompts are bypassed for this browser chat session.': '当前浏览器聊天会话已绕过审批和敏感路径提示。',
    'Approval and sensitive-path prompts are bypassed by the global permission mode.': '全局权限模式已绕过审批和敏感路径提示。',
    'Host execution is enabled; risky tool calls still use approval prompts.': '已启用主机执行；有风险的工具调用仍会弹审批提示。',
    'Actual': '实际',
    'Estimated': '估算',
    'Mixed': '混合',
    'Unpriced': '未定价',
    'Ephemeral': '临时',
    'Ephemeral session — cost not yet persisted': '临时会话 — 成本尚未持久化',
    'Actual — cost billed by the provider': '实际 — 由供应商计费',
    'Total is real billed; per-model split is estimated.': '总额为实际计费；按模型拆分是估算。',
    'Estimated — derived locally from token counts': '估算 — 由本地 Token 数推算',
    'Mixed — partial billing data, rest estimated': '混合 — 部分计费数据，其余估算',
    'Unpriced — no pricing table entry for this model': '未定价 — 定价表中无此模型',
    'No cost recorded': '未记录成本',
    'Approval strategy:': '审批策略：',
    'Approved:': '已批准：',
    'Denied:': '已拒绝：',
    'Approval bypass enabled:': '已启用审批绕过：',
    'Failed to load approvals:': '加载审批失败：',
    'Failed to save strategy:': '保存策略失败：',

    // -- 定时任务页 --
    'Control · Schedule': '控制 · 调度',
    'Cron Jobs': '定时任务',
    'Time-driven tasks — orchestrate reminders, agent turns, and recurring work.': '定时任务 — 编排提醒、智能体回合和周期性工作。',
    'Search jobs…': '搜索任务…',
    'New job': '新建任务',
    'Next 12 hours': '未来 12 小时',
    'upcoming run': '即将运行',
    'All schedules': '全部计划',
    'Cards': '卡片',
    'Table': '表格',
    'View mode': '视图模式',
    'Active schedules': '活跃计划',
    'Next run': '下次运行',
    'Last 24h runs': '过去 24h 运行',
    'Mix': '混合',
    'paused': '已暂停',
    'all enabled': '全部已启用',
    'no upcoming runs': '无即将运行',
    'reminders · agent tasks': '提醒 · 智能体任务',
    'Reminders': '提醒',
    'Agent tasks': '智能体任务',
    'Kind': '类型',
    'Target': '目标',
    'Schedule': '计划',
    'Last Run': '上次运行',
    'Run now': '立即运行',
    'Running…': '运行中…',
    'paused': '已暂停',
    'enabled': '已启用',
    'Show run history': '显示运行历史',
    'Prompt': '提示',
    'Last run': '上次运行',
    'Reminder': '提醒',
    'Agent task': '智能体任务',
    'System event': '系统事件',
    'awaiting update': '等待更新',
    'Run history': '运行历史',
    '→ Chat': '→ 聊天',
    'Time': '时间',
    'Duration': '耗时',
    'Delivery': '投递',
    'Reply': '回复',
    'No run history yet.': '尚无运行历史。',
    'Failed to load run history.': '加载运行历史失败。',
    'New schedule': '新建计划',
    'Edit schedule': '编辑计划',
    'Edit Schedule': '编辑计划',
    'Create a job': '创建任务',
    'Name': '名称',
    'Schedule type': '调度类型',
    'Cron expression': 'Cron 表达式',
    'Fixed interval': '固定间隔',
    'One-time ISO time': '一次性 ISO 时间',
    'Enter a 5-field cron expression to preview': '输入 5 字段的 Cron 表达式以预览',
    'Presets:': '预设：',
    'Every 5m': '每 5 分钟',
    'Hourly': '每小时',
    'Weekdays 09:00': '工作日 09:00',
    'Sundays midnight': '周日午夜',
    'Interval (seconds)': '间隔（秒）',
    'ISO time': 'ISO 时间',
    'Timezone (IANA)': '时区（IANA）',
    'Leave empty to evaluate the cron expression in UTC. Example:': '留空则按 UTC 解析 Cron 表达式。例如：',
    'Job mode': '任务模式',
    'Static Reminder (no model)': '静态提醒（不使用模型）',
    'Background Agent Task (choose session)': '后台智能体任务（选择会话）',
    'System Event (Main)': '系统事件（主会话）',
    'Static reminders deliver text directly. Agent tasks run the model in current, isolated, or named sessions.': '静态提醒直接发送文本。智能体任务在当前、隔离或命名会话中运行模型。',
    'Agent ID': '智能体 ID',
    'Session target': '会话目标',
    'Agent main session': '智能体主会话',
    'Current chat session': '当前聊天会话',
    'Isolated cron session': '隔离的 Cron 会话',
    'Named session': '命名会话',
    'Named session key': '命名会话标识',
    'Use a full session key from the chat header.': '使用聊天页头中的完整会话标识。',
    'Choose where this scheduled run keeps its conversation context.': '选择此计划任务的对话上下文存放位置。',
    'Message / Prompt': '消息 / 提示',
    'Task prompt': '任务提示',
    'Reminder text': '提醒文本',
    'Event text': '事件文本',
    'Run daily report…': '运行每日报告…',
    'Advanced delivery & wake': '高级投递与唤醒',
    'Wake mode': '唤醒模式',
    'Now (fire immediately on schedule)': '立即触发（按计划立即执行）',
    'Next heartbeat (defer to main loop)': '下次心跳（延迟到主循环）',
    'Use `next-heartbeat` for main-session jobs that should ride the existing turn queue.': '对于应搭便车使用现有轮次队列的主会话作业，请使用 `next-heartbeat`。',
    'Delivery mode': '投递方式',
    'Default (inferred from session)': '默认（根据会话推断）',
    'None (run silently)': '无（静默运行）',
    'Announce to channel': '通知到渠道',
    'Post to webhook': '推送到 Webhook',
    'Recipient': '接收人',
    'Account id': '账户 ID',
    'Webhook URL': 'Webhook 地址',
    'Webhook bearer token': 'Webhook Bearer 令牌',
    'optional bearer token': '可选的 Bearer 令牌',
    'Best-effort delivery (do not fail the job when delivery fails)': '尽力投递（投递失败时不要使任务失败）',
    'Failure destination': '失败通知目标',
    'Route failures to': '将失败通知发送到',
    'Disabled (no separate failure alert)': '禁用（不单独告警）',
    'A channel': '一个渠道',
    'A webhook': '一个 Webhook',
    'Enabled': '已启用',
    'Save schedule': '保存计划',
    'No matches': '无匹配',
    'No schedules match your search. Try a different query, or clear it to see everything.': '没有匹配搜索的计划。请换个关键词，或清空以查看全部。',
    'Set the rhythm.': '设定节奏。',
    'No schedules yet. Create your first cron job to wake an agent, fire a reminder, or kick off recurring work — all on time, all on your terms.': '尚无计划。创建你的第一个 Cron 任务以唤醒智能体、发送提醒或启动周期性工作 — 准时、按你节奏。',
    'No schedules yet. Create your first cron job to wake an agent, fire a reminder,': '尚无计划。创建你的第一个 Cron 任务以唤醒智能体、发送提醒，',
    'or kick off recurring work — all on time, all on your terms.': '或启动周期性工作 — 准时、按你节奏。',
    'Try a preset': '试试预设',
    'Weekday morning reminder': '工作日早晨提醒',
    'Hourly agent check': '每小时智能体检查',
    'Friday agent wrap-up': '周五智能体总结',
    'awaiting first run': '等待首次运行',
    'Off by default. Enable cron or dream to synthesize gated meta-skills from usage patterns.': '默认关闭。启用 Cron 或梦境，从使用模式合成通过门控的元技能。',
    'Run on ': '运行于 ',
    'No schedules yet. Create your first cron job to wake an agent, fire a reminder, or kick off recurring work — all on time, all on your terms.': '尚无计划。创建你的第一个 Cron 任务，唤醒智能体、发送提醒或启动周期性工作 — 准时，按你的节奏。',
    'Create your first schedule': '创建你的第一个计划',
    'Try a preset': '试试预设',
    'Weekday morning reminder': '工作日早晨提醒',
    'Hourly agent check': '每小时智能体检查',
    'Friday agent wrap-up': '周五智能体总结',
    'Failed to load cron jobs:': '加载 Cron 任务失败：',
    'paused': '已暂停',
    'resumed': '已恢复',
    'Update failed:': '更新失败：',
    'Run complete:': '运行完成：',
    'Run failed:': '运行失败：',
    'Job triggered': '任务已触发',
    'Job deleted': '任务已删除',
    'Delete failed': '删除失败',
    'Name is required': '名称必填',
    'Interval must be an integer number of seconds': '间隔必须为整数秒',
    'ISO time is required': 'ISO 时间必填',
    'Current session key is required': '当前会话标识必填',
    'Named session key is required': '命名会话标识必填',
    'Schedule updated': '计划已更新',
    'Schedule created': '计划已创建',
    'Save failed': '保存失败',
    'Save failed:': '保存失败：',
    'Webhook URL is required for webhook delivery': 'Webhook 投递需要填写 URL',
    'Failure-destination webhook URL is required': '失败通知 Webhook URL 必填',
    'Failure destination channel needs a channel or recipient': '失败通知渠道需指定渠道或接收人',
    'Could not parse expression — expected 5 fields (m h dom mon dow).': '无法解析表达式 — 预期 5 个字段（分 时 日 月 周）。',
    'matches a custom cadence': '匹配自定义节奏',
    'Delete schedule': '删除计划',
    'now': '现在',
    'just now': '刚刚',
    'ago': '前',
    'in': '后',
    'today': '今天',
    'tomorrow': '明天',
    'Jan': '1 月',
    'Feb': '2 月',
    'Mar': '3 月',
    'Apr': '4 月',
    'May': '5 月',
    'Jun': '6 月',
    'Jul': '7 月',
    'Aug': '8 月',
    'Sep': '9 月',
    'Oct': '10 月',
    'Nov': '11 月',
    'Dec': '12 月',
    'Sun': '日',
    'Mon': '一',
    'Tue': '二',
    'Wed': '三',
    'Thu': '四',
    'Fri': '五',
    'Sat': '六',
    'Runtime status': '运行状态',
    'No channels configured.': '未配置渠道。',
    'No key required while': '未启用时无需密钥',
    'Connection options': '连接选项',
    'Memory embedding connection': '记忆嵌入连接',
    'Provider connection': '供应商连接',
    'Save Provider': '保存供应商',
    'Save Router': '保存路由器',
    'Save Channel': '保存渠道',
    'Save web search': '保存网页搜索',
    'Save memory embedding': '保存记忆嵌入',
    'Save image generation': '保存图像生成',
    'Save voice audio': '保存语音音频',
    'Audio needs': '音频依赖',
    'Image needs': '图像依赖',
    'Search needs': '搜索依赖',
    'Memory needs': '记忆依赖',
    'Channel needs': '渠道依赖',
    'Provider needs': '供应商依赖',
    'Voice audio': '语音音频',
    'Image generation': '图像生成',
    'Memory embedding': '记忆嵌入',
    'Memory recall': '记忆召回',
    'Web search': '网页搜索',
    'Keyword search stays available; embeddings are disabled.': '关键词搜索仍可用；嵌入已禁用。',
    'Uses local BGE embeddings; no remote key is needed.': '使用本地 BGE 嵌入；无需远程密钥。',
    'Uses your Ollama server; no API key is needed.': '使用你的 Ollama 服务；无需 API 密钥。',
    'Local-first memory search; optional remote fallback can be configured.': '本地优先的记忆搜索；可配置远程回退。',
    'Remote memory embeddings are configured for new turns.': '新回合已配置远程记忆嵌入。',
    'Remote memory embeddings need a visible provider key before they can run.': '远程记忆嵌入需要可见的供应商密钥才能运行。',
    'Image generation is hidden from agents until this capability is enabled.': '启用此能力前，图像生成对智能体不可见。',
    'Image generation will be available in new turns using the same provider key.': '图像生成将在新回合中可用，使用同一供应商密钥。',
    'Image generation will be available in new turns once the gateway has the visible key.': '网关拥有可见密钥后，图像生成将在新回合中可用。',
    'Image generation is enabled but still needs a visible provider key before agents can use it.': '图像生成已启用，但仍需要可见的供应商密钥才能被智能体使用。',
    'Voice audio tools stay hidden until this capability is enabled.': '启用此能力前，语音音频工具对智能体不可见。',
    'Voice audio tools are ready for TTS, transcription, dubbing, cloning, conversion, and music.': '语音音频工具已就绪，支持 TTS、转录、配音、克隆、转换和音乐。',
    'Voice audio is enabled but still needs a visible provider key.': '语音音频已启用，但仍需要可见的供应商密钥。',
    'Web search is off until a provider is selected.': '未选择供应商前网页搜索处于关闭状态。',
    'Web search is ready for new turns.': '网页搜索已就绪，可用于新回合。',
    'Web search is selected but still needs a visible provider key.': '已选择网页搜索，但仍需要可见的供应商密钥。',
    'is not visible to the gateway.': '对网关不可见。',
    'Choose a provider to see required fields.': '选择供应商以查看必填字段。',
    'Choose a provider first to preview and save SquillaRouter tiers.': '请先选择供应商以预览和保存 SquillaRouter 层级。',
    'Save the provider before saving router tiers.': '请先保存供应商再保存路由器层级。',
    'Choose a provider before saving.': '请先选择供应商再保存。',
    'Choose a provider before saving router tiers.': '请先选择供应商再保存路由器层级。',
    'Provider saved.': '供应商已保存。',
    'Router saved.': '路由器已保存。',
    'Channel saved. Restart required.': '渠道已保存。需重启。',
    'Memory embedding saved. Restart required.': '记忆嵌入已保存。需重启。',
    'Search saved.': '搜索已保存。',
    'Image generation saved.': '图像生成已保存。',
    'Voice audio saved.': '语音音频已保存。',
    'saved $': '已保存 $',
    'Start or restart the gateway with that variable set.': '设置该变量后启动或重启网关。',
    'reference. Keep it set for gateway restarts.': '引用。网关重启时保留此设置。',
    'is required.': '必填。',
    'OpenSquilla setup': 'OpenSquilla 入门设置',
    'Action needed': '需要处理',
    'Ready to run': '准备就绪',
    'Exit setup and return to Overview': '退出设置并返回概览',
    'Exit setup': '退出设置',
    'Provider': '提供商',
    'Router Tiers': '路由器层级',
    'Channels': '渠道',
    'Capabilities': '能力',
    'Finish': '完成',
    'Provider first': '先选供应商',
    'Review': '检查',
    'Check': '检查',
    'Missing': '缺少',
    'Connect a model provider': '连接一个模型供应商',
    'Review setup sections for pending actions': '检查设置中待处理项',
    'SquillaRouter tiers': 'SquillaRouter 层级',
    'choose provider': '选择供应商',
    'SquillaRouter ready': 'SquillaRouter 就绪',
    'Direct only': '仅直连',
    'Advanced provider connection': '高级供应商连接',
    'Search behavior': '搜索行为',
    'Setup steps': '设置步骤',
    'Onboarding readiness': '入门就绪度',
    'Mode': '模式',
    'SquillaRouter': 'SquillaRouter',
    'Default text model': '默认文本模型',
    'Route c0': 'c0 路由',
    'Route c1': 'c1 路由',
    'Route c2': 'c2 路由',
    'Route c3': 'c3 路由',
    'Tier': '层级',
    'Thinking': '思考',
    'Image': '图像',
    'Layer': '层级',
    'layers': '层',
    'layer': '层',
    'event': '个事件',
    'events': '个事件',
    'task': '个任务',
    'tasks': '个任务',
    'session': '个会话',
    'sessions': '个会话',
    'agent': '个智能体',
    'agents': '个智能体',
    'model': '个模型',
    'models': '个模型',
    'channel': '个渠道',
    'channels': '个渠道',
    'skill': '个技能',
    'skills': '个技能',
    'tool': '个工具',
    'tools': '个工具',
    'item': '项',
    'items': '项',
    'key': '个键',
    'keys': '个键',
    'request': '个请求',
    'requests': '个请求',
    'finding': '项结果',
    'findings': '项结果',
    'error': '个错误',
    'errors': '个错误',
    'warning': '个警告',
    'warnings': '个警告',
    'message': '条消息',
    'messages': '条消息',
    'proposal': '个提案',
    'proposals': '个提案',
    'approval': '个审批',
    'approvals': '个审批',
    'built-in': '个内置',
    'off': '关闭',
    'none': '无',
    'minimal': '最少',
    'low': '低',
    'medium': '中',
    'high': '高',
    'xhigh': '极高',
    'Channel type': '渠道类型',
    'Connected': '已连接',
    'connecting': '连接中',
    'Capability Center': '能力中心',
    'Web search · Memory recall · Image generation · Voice audio': '网页搜索 · 记忆召回 · 图像生成 · 语音音频',
    'Max results': '最大结果数',
    'API key': 'API 密钥',
    'API key env': 'API 密钥环境变量',
    'Advanced search options': '高级搜索选项',
    'HTTP proxy': 'HTTP 代理',
    'Use environment proxy': '使用环境变量代理',
    'Fallback policy': '回退策略',
    'Network retry': '网络重试',
    'Diagnostics': '诊断',
    'leave blank to keep current': '留空保留当前值',
    'not required for this provider': '此供应商无需填写',
    'ONNX directory': 'ONNX 目录',
    'Fallback API key': '回退 API 密钥',
    'Base URL': '基础 URL',
    'Remote fallback options': '远程回退选项',
    'Primary model': '主模型',
    'TTS voice': 'TTS 语音',
    'TTS model': 'TTS 模型',
    'Language code': '语言代码',
    'eleven_multilingual_v2': 'eleven_multilingual_v2',
    'ELEVENLABS_API_KEY': 'ELEVENLABS_API_KEY',
    'OPENAI_API_KEY': 'OPENAI_API_KEY',
    'OPENROUTER_API_KEY': 'OPENROUTER_API_KEY',
    'SEARCH_API_KEY': 'SEARCH_API_KEY',
    'Fix now': '立即修复',
    'CLI handoff': 'CLI 衔接',
    'CLI recipes': 'CLI 命令清单',
    'not configured': '未配置',
    'SquillaRouter defaults': 'SquillaRouter 默认',
    'disabled': '已禁用',
    'choose a provider first': '请先选择供应商',
    'Open Overview': '打开概览',
    'Required setup': '必填设置',
    'Optional capabilities': '可选能力',
    'Choose provider': '选择供应商',
    'Fix': '修复',
    'Configure': '配置',
    'Set environment key': '设置环境变量',
    'Guided CLI': '引导式 CLI',
    'Check status': '检查状态',
    'Provider options': '供应商选项',
    'Router tiers': '路由器层级',
    'Search options': '搜索选项',
    'Channel options': '渠道选项',
    'Image options': '图像选项',
    'Memory options': '记忆选项',
    'Restart gateway after env fix': '修好环境变量后重启网关',
    'Copy ': '复制',
    ' command': '命令',
    'is not visible': '不可见',
    'is not visible to this gateway process. Set it before starting or restarting the gateway, or paste an API key instead.': '对当前网关进程不可见。请在启动或重启网关前设置该变量，或直接粘贴 API 密钥。',
    'Copy set provider key command': '复制设置供应商密钥命令',
    'Copy set search key command': '复制设置搜索密钥命令',
    'Copy set image key command': '复制设置图像密钥命令',
    'Copy set audio key command': '复制设置音频密钥命令',
    'Copy set memory key command': '复制设置记忆密钥命令',
    'Copy set environment key command': '复制设置环境变量命令',
    'Failed to load setup catalog:': '加载设置目录失败：',
    'Copied command': '已复制命令',
    'Choose a provider': '选择供应商',

    // -- 配置页 --
    'Advanced gateway configuration. Use guided setup for provider, router, channels, and extras.': '高级网关配置。使用引导式设置来配置供应商、路由器、渠道和扩展。',
    'Editor mode': '编辑器模式',
    'Form': '表单',
    'YAML': 'YAML',
    'Guided setup': '引导式设置',
    'Open guided setup': '打开引导式设置',
    'Reload config': '重新加载配置',
    'Save config': '保存配置',
    'Config sections': '配置分组',
    'Core': '核心',
    'AI & Agents': 'AI 与智能体',
    'Memory': '记忆',
    'Communication': '通信',
    'Automation': '自动化',
    'Infrastructure': '基础设施',
    'Search keys & values…': '搜索键与值…',
    'No matching fields': '无匹配字段',
    'changes pending': '项待保存',
    'View diff': '查看差异',
    'loaded config': '已加载配置',
    'unsaved draft': '未保存草稿',
    'General': '常规',
    'field': '个字段',
    'fields': '个字段',
    'Enabled': '已启用',
    'Disabled': '已禁用',
    'Invalid JSON': '无效的 JSON',
    'JSON · empty list': 'JSON · 空列表',
    'JSON · empty object': 'JSON · 空对象',
    'JSON · value': 'JSON · 值',
    'item': '项',
    'items': '项',
    'key': '个键',
    'keys': '个键',
    'No description yet — see the docs.': '暂无描述 — 请查阅文档。',
    'Network interface the gateway binds to. Defaults to 127.0.0.1 (loopback). Use 0.0.0.0 to expose on all interfaces — opt-in only, never on an untrusted network.': '网关绑定的网络接口。默认为 127.0.0.1（回环）。使用 0.0.0.0 暴露在所有接口 — 仅在受信任网络上启用。',
    'TCP port for the ASGI gateway. Default 18791. Pick a free port; the WebSocket and REST endpoints share it.': 'ASGI 网关的 TCP 端口。默认 18791。请选择空闲端口；WebSocket 和 REST 端点共用。',
    'Security-sensitive developer mode. Auth scope expansion can take effect immediately for new connections; Starlette debug, uvicorn log level, and some startup wiring need a gateway restart. Keep it off in shared deployments.': '安全敏感的开发者模式。授权范围扩展可对新连接立即生效；但 Starlette debug、uvicorn 日志级别和部分启动配置需重启网关。在共享部署中请保持关闭。',
    'Default standard diagnostics mode at gateway startup. Raw turn-call capture stays off unless OPENSQUILLA_TURN_CALL_LOG=1 or the running gateway is switched with opensquilla diagnostics on --raw.': '网关启动时的默认标准诊断模式。除非设置 OPENSQUILLA_TURN_CALL_LOG=1 或在运行中的网关上用 `opensquilla diagnostics on --raw` 切换，否则不会启用原始回合调用捕获。',
    'Writes gateway debug.log records for operator troubleshooting. This is separate from raw turn-call capture, which requires OPENSQUILLA_TURN_CALL_LOG=1 or opensquilla diagnostics on --raw.': '写入网关 debug.log 记录用于运维排错。这与原始回合调用捕获是分开的；后者需要 OPENSQUILLA_TURN_CALL_LOG=1 或 `opensquilla diagnostics on --raw`。',
    'Minimum gateway file log level. OPENSQUILLA_LOG_LEVEL can override this at runtime.': '网关文件日志的最低级别。OPENSQUILLA_LOG_LEVEL 可在运行时覆盖。',
    'Maximum debug.log size before rotation. Set to 0 to disable rotation in the stdlib handler.': '轮转前 debug.log 的最大大小。设为 0 禁用标准库处理器的轮转。',
    'Number of rotated debug.log backups to retain.': '保留的 debug.log 轮转备份数。',
    'Maximum inline size for canonical tokenjuice tool-result projections. Raw tool output is transient and is not stored.': '标准 tokenjuice 工具结果投影的最大内联大小。原始工具输出是临时的，不存储。',
    'Turn the ML-powered tier router on or off. When off, every request uses the default model regardless of complexity.': '开启或关闭机器学习驱动的层级路由器。关闭时，所有请求都使用默认模型，不考虑复杂度。',
    'Rollout stage for new router model versions. Higher phases enable more aggressive routing decisions.': '新路由器模型版本的发布阶段。阶段越高，路由决策越激进。',
    'When true, the gateway fails fast on startup if the router cannot initialize (missing ONNX runtime, model files, etc.). Set false to fall back silently.': '为 true 时，若路由器无法初始化（缺少 ONNX 运行时、模型文件等），网关在启动时立即失败。设为 false 则静默回退。',
    'Long-term memory embedding provider. Defaults to local bundled BGE in auto mode when available; remote embeddings require explicit memory embedding configuration.': '长期记忆嵌入供应商。在 auto 模式下，如可用，默认使用本地内置 BGE；远程嵌入需要显式的记忆嵌入配置。',
    'Canonical memory embedding provider: auto, none, local, openai/openai-compatible, or ollama. This is independent from the chat LLM provider.': '标准记忆嵌入供应商：auto、none、local、openai/openai-compatible 或 ollama。与聊天 LLM 供应商独立。',
    'API key for the memory embedding endpoint. This does not inherit the chat/OpenRouter key in auto mode.': '记忆嵌入端点的 API 密钥。auto 模式下不继承聊天/OpenRouter 密钥。',
    'OpenAI-compatible API root for memory indexing, for example https://api.openai.com/v1. The provider appends /embeddings.': '记忆索引的 OpenAI 兼容 API 根地址，例如 https://api.openai.com/v1。供应商会自动追加 /embeddings。',
    'Optional ONNX directory for a custom local embedding model. Leave empty to use the bundled BGE-small model.': '自定义本地嵌入模型的可选 ONNX 目录。留空使用内置 BGE-small 模型。',
    'Memory retrieval mode. "hybrid" uses vectors when an embedding provider is available; "fts_only" disables vectors.': '记忆检索模式。"hybrid" 在嵌入供应商可用时使用向量；"fts_only" 禁用向量。',
    'Runtime sandbox switch. The out-of-box posture keeps this false; use opensquilla sandbox on|bypass|full to change sandbox and permission defaults together.': '运行时沙箱开关。开箱即用保持为 false；可使用 `opensquilla sandbox on|bypass|full` 一起修改沙箱和权限默认值。',
    'Risk grading and approval gate for tool actions. Keep this paired with sandbox.sandbox unless using the sandbox CLI posture commands.': '工具操作的风险分级和审批门控。除非使用 sandbox CLI 姿态命令，否则请与 sandbox.sandbox 配合使用。',
    'Default owner/operator permission mode: bypass is the out-of-box local posture, off keeps sandboxed execution, on uses host execution with approvals, and full bypasses sensitive-path gates too.': '默认所有者/操作员权限模式：bypass 为开箱即用的本地姿态；off 保持沙箱执行；on 使用主机执行并启用审批；full 同时绕过敏感路径门控。',
    'Anthropic prompt cache control. "auto" (default) lets the provider decide; "on" forces caching; "off" disables it entirely.': 'Anthropic 提示词缓存控制。"auto"（默认）由供应商决定；"on" 强制开启缓存；"off" 完全禁用。',
    'Soft cap on the assembled prompt size. When exceeded, the configured overflow policy kicks in (summarize, truncate, or refuse).': '组装后提示词大小的软上限。超出后，配置的溢出策略生效（摘要、截断或拒绝）。',
    '"auto_summarize" compacts older history via a small LLM; "hard_truncate" drops oldest turns; "refuse" rejects the turn with a stable error.': '"auto_summarize" 通过小型 LLM 压缩较早历史；"hard_truncate" 丢弃最早的回合；"refuse" 以稳定错误拒绝该回合。',
    'Gateway auth scheme. "token" requires a static bearer token; "none" is open (loopback only); other modes per deployment.': '网关认证方式。"token" 需要静态 Bearer 令牌；"none" 开放（仅回环）；其他方式按部署配置。',
    'Failed to load config:': '加载配置失败：',
    'Fix invalid JSON before saving': '请先修复无效的 JSON 再保存',
    'No changes to save': '无修改可保存',
    'Config applied. Gateway restart required for the change to take effect.': '配置已应用。需重启网关才能生效。',
    'Config applied': '配置已应用',
    'Apply failed:': '应用失败：',
    'Config saved. Gateway restart required for the change to take effect.': '配置已保存。需重启网关才能生效。',
    'Config saved': '配置已保存',

    // -- 用量页 --
    'Control · Analytics': '控制 · 分析',
    'Tokens, cost, and per-model spend across every session.': '每个会话的 Token、成本和按模型支出。',
    'Total cost': '总成本',
    'Avg cost / session': '每会话平均成本',
    'across all models': '跨所有模型',
    'running average': '滚动平均',
    'In': '输入',
    'Out': '输出',
    'Cache R': '缓存读',
    'Cache W': '缓存写',
    'Tokens': 'Token',
    'Cost': '成本',
    'All': '全部',
    '7d': '7 天',
    '14d': '14 天',
    '30d': '30 天',
    'Input': '输入',
    'Output': '输出',
    'Top sessions by total tokens': '按总 Token 排行的会话',
    'Top sessions by cost': '按成本排行的会话',
    'showing': '显示',
    'of': ' / ',
    'No data in the selected window.': '所选时间范围内无数据。',
    'Session': '会话',
    'Source': '来源',
    'No usage data yet': '尚无用量数据',
    'Run a session and token spend will appear here automatically.': '运行一次会话，Token 消耗将自动显示在这里。',
    'By model': '按模型',
    'No model usage yet.': '尚无模型用量。',
    'Share of total cost': '占总成本比例',
    'auto ·': '自动 ·',
    'models': '个模型',
    'model': '个模型',
    'Per-model split is estimated; total is the actual billed amount.': '按模型拆分是估算的；总额为实际计费金额。',
    'CNY values use baked-in rate': '人民币值使用内置汇率',
    'Verify against current FX for accounting use.': '财务对账请按当前汇率核算。',
    'Download CSV': '下载 CSV',
    'Currency': '货币',
    'Chart metric': '图表指标',
    'Date range': '日期范围',
    'Failed to load usage:': '加载用量失败：',

    // -- 日志页 --
    'Live gateway log stream — filter, follow, and export.': '网关日志实时流 — 筛选、跟踪和导出。',
    'Log status loading': '日志状态加载中',
    'Log status unavailable': '日志状态不可用',
    'Diagnostics raw': '诊断 - 原始',
    'Diagnostics standard': '诊断 - 标准',
    'Diagnostics off': '诊断 - 关闭',
    'Standard diagnostics and raw capture are separate levels. Use opensquilla diagnostics on --raw for raw turn-call capture.': '标准诊断和原始捕获是两个独立级别。使用 `opensquilla diagnostics on --raw` 启用原始回合调用捕获。',
    'Diagnostics raw mode is active for future turns. Raw source:': '未来的回合将使用诊断原始模式。原始数据源：',
    'Levels': '级别',
    'Filter messages…': '筛选消息…',
    'Filter log messages': '筛选日志消息',
    'Auto-follow': '自动跟踪',
    'TRACE': 'TRACE',
    'DEBUG': 'DEBUG',
    'INFO': 'INFO',
    'WARN': 'WARN',
    'ERROR': 'ERROR',
    'In view': '视图中',
    'of $': '/ $',
    'loaded': '已加载',
    'Errors': '错误',
    'review needed': '需检查',
    'Warnings': '警告',
    'recent advisories': '最近的提醒',
    'Info / Debug': '信息 / 调试',
    'routine output': '常规输出',
    'Loading logs…': '加载日志中…',
    'No logs yet.': '尚无日志。',
    'No lines match the current filter.': '当前筛选下无匹配行。',
    'Download filtered log lines': '下载筛选后的日志行',
    'Log refresh failed:': '刷新日志失败：',

    // -- 聊天页 chrome（不含消息内容）--
    'Chat session': '聊天会话',
    'Switch chat session': '切换聊天会话',
    'Copy session key': '复制会话标识',
    'Idle': '空闲',
    'Request ctx': '请求上下文',
    'Chat conversation': '聊天对话',
    'Watching': '观察中',
    'Tracking': '追踪中',
    'Sensing': '感知中',
    'Pulsing': '脉动中',
    'Thinking': '思考中',
    'Drafting': '起草中',
    'Polishing': '打磨中',
    'Message...': '消息...',
    'Message to send': '要发送的消息',
    'Record voice input': '录制语音输入',
    'New chat session in the current agent': '在当前智能体中开启新聊天',
    'Export as Markdown': '导出为 Markdown',
    'Send message': '发送消息',
    'Send (queues while streaming)': '发送（流式输出时排队）',
    'Stop current response (Esc)': '停止当前回复（Esc）',
    'Send (queues until compaction finishes)': '发送（待压缩完成后排队）',
    'Send (queues for after current response)': '发送（待当前回复完成后排队）',
    'Stop recording': '停止录制',
    'Stop recording voice input': '停止录制语音输入',
    'Transcribing voice input': '转录语音输入中',
    'Run modes — execution, router': '运行模式 — 执行、路由器',
    'Run modes': '运行模式',
    'Composer settings': '撰写器设置',
    'Execution mode': '执行模式',
    'Approval prompts are active. Click to enable approval bypass for this browser session.': '审批提示已激活。点击以在当前浏览器会话启用审批绕过。',
    'Squilla Router': 'Squilla 路由器',
    'Squilla router': 'Squilla 路由器',
    'Visual effects': '视觉效果',
    'Show router and savings effects': '显示路由器和节省效果',
    'Attach files': '附加文件',
    'Attach files:': '可附加文件：',
    'No messages yet.': '尚无消息。',
    'User message actions': '用户消息操作',
    'Squilla message actions': 'Squilla 消息操作',
    'Copy message': '复制消息',
    'Edit message': '编辑消息',
    'Failed:': '失败：',
    'Switch session': '切换会话',
    'Search sessions…': '搜索会话…',
    'Search sessions': '搜索会话',
    'Enter session key...': '输入会话标识...',
    'Session list unavailable. Enter a key above.': '会话列表不可用。请在上方输入会话标识。',
    'Switch to typed session': '切换到已输入的会话',
    'Web chat': '网页聊天',
    'CLI': 'CLI',
    'Sub-agents': '子智能体',
    'Other': '其他',
    'current': '当前',
    'No sessions found.': '未找到会话。',
    'Older history is available.': '可加载更早的历史。',
    'Older context was compacted for the model.': '较早的上下文已为模型压缩。',
    'Export the session for exact text.': '导出会话以获取准确文本。',
    'Load earlier': '加载更早',
    'Retry': '重试',
    'Retry history': '重试历史',
    'Today': '今天',
    'Yesterday': '昨天',
    'You': '你',
    'Squilla': 'Squilla',
    'Sub-agent': '子智能体',
    'Step ·': '步骤 ·',
    'tool': '工具',
    'View full': '查看完整',
    'Tool Result': '工具结果',
    'Search provider:': '搜索供应商：',
    'Download': '下载',
    'data': '数据',
    'doc': '文档',
    'code': '代码',
    'audio': '音频',
    'file': '文件',
    'Subagent:': '子智能体：',
    'Subagent completion': '子智能体已完成',
    'Cron': '定时任务',
    'Please confirm these details': '请确认以下信息',
    'You can also keep chatting in the message box below to add or refine info, reply "go ahead" to start, or "cancel" to abort.': '你也可以在下方消息框继续聊天以补充或调整信息，回复"开始"启动，或"取消"中止。',
    'We noticed details from your earlier messages — please confirm or override below:': '我们注意到你之前消息中的细节 — 请在下方确认或修改：',
    'auto-detected from earlier — edit if needed': '从之前自动识别 — 如有需要请编辑',
    'unclear, please specify': '不明确，请说明',
    'Submit': '提交',
    'System inferred answers from conversation context': '系统从对话上下文推断答案',
    'You said:': '你说：',
    'Fields the system would have asked for, now inferred from context:': '系统原本会询问的字段，现已从上下文推断：',
    'Inferred from:': '推断依据：',
    'If anything looks wrong, reply "change <field>" or restate your request.': '如有错误，回复"修改 <字段>"或重新描述你的需求。',
    '(required)': '（必填）',
    'interrupted': '已中断',
    'Pending': '待处理',
    'Clear all pending messages': '清空所有待处理消息',
    '(attachment only)': '（仅附件）',
    'Remove': '移除',
    'Remove attachment': '移除附件',
    'Reading...': '读取中…',
    'Uploading...': '上传中…',
    ' • staged': ' • 已暂存',
    'KB': ' KB',
    'attachment': '附件',
    'Exported as Markdown': '已导出为 Markdown',
    'No messages to export': '没有可导出的消息',
    'Stopped': '已停止',
    'Stopped — pending recovered to input': '已停止 — 待处理已恢复到输入框',
    'Queued': '已排队',
    'Pending message recovered after': '待处理消息已在...后恢复',
    'The task timed out before it could finish.': '任务超时未完成。',
    'Agent error': '智能体错误',
    'Send failed': '发送失败',
    'Send failed:': '发送失败：',
    'artifact': 'artifact',
    'Bypass N/A': '绕过 N/A',
    'Bypass requires a local owner session. The gateway is bound to a non-loopback address, so this client cannot toggle elevated mode.': '绕过需要本地所有者会话。网关绑定在非回环地址上，因此此客户端无法切换提权模式。',
    'Session BYPASS': '会话 BYPASS',
    'Session FULL': '会话 FULL',
    'Global BYPASS': '全局 BYPASS',
    'Global FULL': '全局 FULL',
    'Enable approval bypass?': '启用审批绕过？',
    'This allows host execution without approval prompts in this browser session. This maps to /elevated bypass.': '允许在当前浏览器会话中不经审批提示直接执行主机命令。这对应 /elevated bypass。',
    'Sensitive-path checks remain active.': '敏感路径检查仍生效。',
    'Enable bypass': '启用绕过',
    'Bypass requires a local owner session (loopback only).': '绕过需要本地所有者会话（仅限回环）。',
    'Failed to sync bypass mode:': '同步绕过模式失败：',
    'New chat session in the current agent:': '已在当前智能体中开启新聊天：',
    'Session reset': '会话已重置',
    'Reset failed:': '重置失败：',
    'Usage page is available from the sidebar': '用量页可在侧边栏打开',
    'Usage cost:': '用量成本：',
    'Usage cost unavailable': '用量成本不可用',
    'Usage:': '用量：',
    'Usage failed:': '用量查询失败：',
    'Unsupported command:': '不支持的命令：',
    'Missed live stream events; transcript refreshed.': '错过部分实时事件；对话记录已刷新。',
    'Session stream subscription failed:': '订阅会话流失败：',
    'Continuing with temporary context compaction for this turn': '本回合使用临时上下文压缩继续',
    'Compact failed': '压缩失败',
    'Compact cancelled': '压缩已取消',
    'Squilla warning': 'Squilla 警告',
    'Stream connection gap detected; reconnecting.': '检测到流连接中断；正在重连。',
    'Wait for file attachment processing to finish': '请等待文件附件处理完成',
    'Wait for the current response to finish': '请等待当前回复完成',
    'No response to regenerate': '没有可重新生成的回复',
    'No previous message to regenerate': '没有上一条消息可重新生成',
    'Wait for ': '请等待',
    'before running': '完成后再运行',
    'Cancel failed:': '取消失败：',
    'Please check required fields': '请检查必填字段',
    'Please fill in at least one field': '请至少填写一个字段',
    'Submit failed:': '提交失败：',
    'Download failed:': '下载失败：',
    'Pasted text is too large to attach directly': '粘贴的文本过大，无法直接附加',
    'Save it as a file or send a shorter summary.': '请保存为文件或发送较短的摘要。',
    'Large pasted text was attached as a .txt file.': '大段粘贴文本已作为 .txt 文件附加。',
    'Unsupported file:': '不支持的文件：',
    'Allowed:': '允许：',
    'File too large:': '文件过大：',
    'Could not read file:': '无法读取文件：',
    'Upload failed for': '上传失败：',
    'Voice input requires HTTPS on public URLs.': '语音输入在公网地址上需要 HTTPS。',
    'Voice input is not available in this browser.': '当前浏览器不支持语音输入。',
    'Voice transcription failed:': '语音转录失败：',
    'Recording voice input...': '正在录制语音输入…',
    'Could not start voice input:': '无法启动语音输入：',
    'No voice audio was recorded.': '未录制到语音。',
    'Voice transcription returned no text.': '语音转录未返回文本。',
    'Voice input transcribed.': '语音输入已转录。',
    'Squilla Router: ON': 'Squilla 路由器：已开启',
    'Squilla Router: OFF': 'Squilla 路由器：已关闭',
    'Visual effects: ON': '视觉效果：已开启',
    'Visual effects: OFF': '视觉效果：已关闭',
    'Session key copied': '会话标识已复制',
    'Wait for the current response to finish': '请等待当前回复完成',
    'Voice input requires HTTPS on public URLs.': '语音输入在公网地址上需要 HTTPS。',
    'Multi-search-engine': '多搜索引擎',
    'Routed this turn': '本回合已路由',
    'Saved ~': '节省约 ',
    'Cost optimized': '成本已优化',
    'combo — ': '连击 — ',
    'consecutive savings turns': '个连续节省回合',

    // -- 表格 / 分页 --
    'Page': '页',
    'of': '/',

    // -- Toast / 错误前缀 --
    'Failed': '失败',
    'Failed:': '失败：',

    // -- 会话状态（来自 components.js _SESSION_STATUS_LABEL） --
    'Aborted by operator': '已由操作员中止',
    'Timed out': '已超时',

    // -- 货币 --
    'CNY': '人民币',
    'USD': '美元',
    'EUR': '欧元',
    '¥ CNY': '¥ 人民币',
    '$ USD': '$ 美元',
    '€ EUR': '€ 欧元',
    'Chinese Yuan': '人民币',
    'US Dollar': '美元',

    // -- 时间相关（来自 UI.relTime） --
    'just now': '刚刚',
    'm ago': '分钟前',
    'h ago': '小时前',
    'd ago': '天前',

    // -- 通用量词 / 修饰 --
    ' ago': '前',
    ' in ': ' 后',

    // ===== MetaSkill 方块 / 技能页补丁 ====================================
    // 这些条目针对 skills.js 里的 .sk-group__meta、.sk-ap-toggle__hint、
    // #skill-detail-dialog、proposal 卡片等结构化说明文本。
    // 完整段落（含内联 <code> 的句子）由 BLOCK_OVERLAIDS.skillsApHint
    // 通过模板重建方式翻译，详见下方 block overlay 实现。
    'Gates': '门控',
    'Proposals': '提案',
    'static-safety profile': '静态安全配置',
    'Static-safety reasons': '静态安全原因',
    'Static-safety': '静态安全',
    'No auto-enable decision recorded.': '未记录自动启用决策。',
    'Auto-enable Audit': '自动启用审计',
    'Auto-Enable Audit': '自动启用审计',
    // Auto-Propose Settings 三条 sk-group__meta
    'Off by default. Enable cron or dream to synthesize gated meta-skills from usage patterns.':
      '默认关闭。启用 Cron 或梦境以从使用模式合成经门控的元技能。',
    // Pending Proposals / Auto-Enabled 的 sk-group__meta
    'meta-skill-creator candidates awaiting your accept/reject decision.':
      '元技能创建器生成的候选提案，等待你接受/拒绝。',
    'Promoted by auto-enable. Disable moves the skill back to pending proposals.':
      '由自动启用机制提升。禁用后会移回待定提案。',
    // Pending Proposals tile 的 title 属性
    'Pending meta-skill proposals — synthesised by meta-skill-creator from your usage patterns':
      '待定元技能提案 — 由元技能创建器根据你的使用模式合成',

    // ===== 全站审计补丁（2026-06-18 audit 跑完后的高频 miss）========
    // 按 miss 频率补 DICT 直接命中。数字/品牌/版本号等不该翻的不在此列。
    'Channel': '渠道',                       // cron-field__label
    'Restart gateway': '重启网关',           // health 页面按钮
    'optional setup items': '个可选设置项',  // "Ready, N optional setup items" 的后半段
    // "Global Bypass" 拆翻问题：把整段放进 DICT，避免 substring 在词边界拆开
    'Global Bypass': '全局 旁路',
    // "Total Tokens" 拆翻问题
    'Total Tokens': '总令牌数',
    'Total token': '总令牌数',
    'total tokens': '总令牌数',
    // 常见健康/状态术语
    'Severity': '严重度',
    'Action': '操作',
    'Actions': '操作',
    'Diagnosis': '诊断',
    'Recovery': '恢复步骤',
    'Impact': '影响',
    'Findings': '诊断项',
    'No findings.': '一切正常。',
    'All clear.': '全部正常。',
    'Bundled': '内置',                          // 技能 layer 标签
    'Workspace': '工作区',                      // 技能 layer 标签
    'Managed': '已管理',                        // 技能 layer 标签
    'Personal': '个人',                         // 技能 layer 标签
    'Project': '项目',                          // 技能 layer 标签
    'Extra': '额外',                            // 技能 layer 标签
    // Health 页 audit 报告（2026-06-18 截图发现未翻）
    'Health': '健康检查',                        // health 页 h2
    'Readiness': '就绪度',
    'Checking': '检查中',
    'INFO': '信息',                             // 严重度 chip
    'SANDBOX': '沙箱',                          // surface chip
    'Gateway': '网关',                          // report context 标签
    'Config': '配置',
    'Agent': '智能体',
    'Channel Count': '渠道数',
    'Posture': '姿态',
    'Permissions': '权限',
    'bypass': '旁路',                          // posture 值
    'Posture bypass': '姿态 旁路',
    // Health 页 finding 的 severity / surface 是后端返回的小写值
    // （health.js 326/328 行：String(finding.severity || 'info')），
    // CSS text-transform: uppercase 让它们看起来是大写。
    'info': '信息', 'warn': '警告', 'error': '错误',
    'sandbox': '沙箱', 'gateway': '网关', 'system': '系统',
    'provider': '提供商', 'image_generation': '图像生成',
    'posture': '姿态',                          // Sandbox posture is bypass
    'posture is bypass': '姿态旁路',            // doctor 后端生成的整句
    'is bypass': '旁路',                        // 同上另一种顺序（substring 兜底）
    'Optional setup steps': '可选设置步骤',     // _stepsHeading('optional')
    'Recovery steps': '恢复步骤',              // _stepsHeading default
    'Reference steps': '参考步骤',              // _stepsHeading('ready')
    'Blocks readiness': '阻塞就绪',            // _impactLabel
    'Degrades': '降级',                         // _impactLabel
    'Optional': '可选',                        // _impactLabel
    'Reference': '参考',                       // _impactLabel
    'bypass is': '旁路',                       // Sandbox posture is bypass → 沙箱 姿态 旁路
    'Active': '活跃',                          // doctor: Active providers ready
    'available': '可用',                       // doctor: 网关 日志 available
    'disabled': '已禁用',                      // doctor: 图像生成 is disabled
    // doctor 后端报告里的 finding 标题常见 "X is Y" 状态模式
    'is disabled': '已禁用',                   // image_generation is disabled
    'is enabled': '已启用',
    'is available': '可用',
    'is ready': '就绪',
    'is degraded': '已降级',
    'is bypass': '旁路',                       // posture is bypass
    'is running': '运行中',
    'is unavailable': '不可用',
    'is connected': '已连接',
    // doctor evidence 标签（_evidenceLabel 把 camelCase 转 Title Case）
    'Configured': '已配置',
    'Primary': '主要',
    'Path': '路径',
    'Conn Id': '连接 ID',
    'Default Mode': '默认模式',
    'Security Grading': '安全评级',
    'Sandbox': '沙箱',
    'Provider': '提供商',
    'Model': '模型',
    'Database': '数据库',
    'OpenSquilla is configured for maximum convenience, not strict isolation.': 'OpenSquilla 配置偏向最大便利性，而非严格隔离。',
    'Configure channels': '配置渠道',
    'Health summary': '健康摘要',               // aria-label
    'Health findings': '健康诊断',             // aria-label
    'Health report context': '健康报告上下文',  // aria-label
    'Refresh health report': '刷新健康报告',    // title 属性
    'Copy command': '复制命令',                // aria-label
    'No findings returned.': '未返回诊断项。',
    'Recovery requires restart': '恢复需要重启',
    'Diagnostics incomplete': '诊断未完成',
    'Repair pending': '修复待处理',
    'Config mismatch': '配置不匹配',
    'Checking readiness': '正在检查就绪状态',
    'Waiting for doctor.status': '等待 doctor.status',
    'Loading health report': '正在加载健康报告',
  });

  // ---- 跳过规则 -----------------------------------------------------------
  // 上半区：OpenSquilla 自身的代码 / chrome（消息、token、模型名等）。
  // 下半区：技能页用户内容（技能名 / 描述 / 子技能名 / 触发词等），
  // 这些是 skill 作者在 SKILL.md frontmatter 里写的内容，不该被
  // DICT substring-replace 干扰（例如把 "meta-skill" 翻成 "元技能"，
  // 把 "memory" 翻成 "记忆"）。如果新增了页面，把用户内容 selector
  // 加到 USER_CONTENT 区，不要放进 CHROME 区。
  const SKIP_SELECTOR = [
    // CHROME —— 系统代码 / UI chrome
    'script', 'style', 'noscript', 'template',
    'pre', 'code', 'kbd', 'samp', 'var', 'tt',
    '.message-content',
    '.markdown-body',
    '.chat-message',
    '.message',
    '.msg-content',
    '.msg-text',
    '.assistant-message',
    '.user-message',
    '.tool-call',
    '.tool-output',
    '[data-message]',
    '[data-role]',
    'input',
    'textarea',
    '[contenteditable="true"]',
    '.prism-code',
    '.token',
    '.ag-mono', // 智能体 ID 等内部标识符
    '.ag-chips',
    '.token-amount', // Token 数字内部不应翻译
    '.model-name', // 模型名不应翻译
    // USER_CONTENT —— 技能作者在 SKILL.md 写的内容，原样保留
    '.sk-card__name',          // 技能标识符（meta-xxx-pipeline 等）
    '.sk-card__desc',          // 技能描述（user-written 多行文本）
    '.sk-card__sub-chip',      // 子技能名（multi-search-engine 等）
    '.sk-chip--trigger',       // 触发词（用户定义的中英文短语）
    '.sk-chip--sub',           // 对话框里的子技能 chip
    '.sk-dialog__name',        // 对话框内技能名
    '.sk-dialog__desc',        // 对话框内技能描述
    '.sk-dialog__req-name',    // 依赖项名
    '.sk-dialog__req-detail',  // 依赖项描述
    '.sk-dialog__path',        // 文件路径
    '.sk-dialog__install-row', // 安装命令含可执行文件名
    '.sk-proposal-row__id',    // 提案 ID（hash 字符串）
    '.sk-prop-chip--auto',     // [auto] 标签
    '.sk-registry__name',      // 社区技能搜索结果名
    '.sk-registry__desc',      // 社区技能搜索结果描述
    // Chat 页：AI 消息正文含英文标识符、工具名、双语内容，绝对不能翻
    '.msg-body',               // 消息正文（user / assistant / tool）
    '.msg-text-seg',           // 消息文本段（流式渲染用）
    '.msg-attachment-text',    // 附件文本
    '.msg-artifact-card__name',// artifact 文件名
    '.msg-artifact-preview',   // 预览区
    // Tool / tool-output 在 chat 里有独立 class
    '.tool-call', '.tool-output',
    // 视觉/装饰元素，不该翻
    '.sk-group__caret',        // ▾ / ▸ 折叠箭头
    '.sk-card__emoji',         // 技能卡 emoji
    // 纯数字 / 标识符容器（DICT 不会有它们，命中也是 0/0 错配）
    '.stat-value',             // overview 顶栏数字
    '.ov-stat__value',         // overview 面板统计值
    '.health-step__number',    // health 检查步骤编号
    '.nav-foot__ver',          // 左下角版本号
    '.nav-badge',              // 侧栏 badge（approval 数等）
    // <b> / <strong> 在 OpenSquilla 里几乎只用于行号 / 计数 / ID（log 行号、
    // SKILL.md 预览行号、approval ID 摘要等）。2026-06-18 audit 全 552 个 miss
    // 里全部是数字内容。如果以后发现有人用 <b> 强调真实文字，单独给那个元素
    // 加 class，再用更具体的选择器翻。
    // 不再把 b/strong 整个 skip 掉 —— health 页有 <strong>Ready</strong>
    // 这种真 chrome 需要翻。改用下面 acceptNode 里的「内容豁免」：纯数字 /
    // 版本号 / UUID / 单符号 即使在 <b>/<strong> 里也跳过。
    '.sk-dialog__emoji',       // 对话框里的技能 emoji
  ].join(',');

  const SKIP_ATTR_SELECTOR = [
    'pre', 'code', '.markdown-body', '.message-content',
    // 与 SKIP_SELECTOR.USER_CONTENT 对齐：这些元素的 title/placeholder
    // 也是用户内容，不该被翻。.sk-card 整张按钮的 title 是
    // "name: description"，是 user content。
    '.sk-card', '.sk-card__name', '.sk-card__desc',
    '.sk-chip--trigger', '.sk-chip--sub',
    '.sk-dialog__name', '.sk-dialog__desc', '.sk-dialog__path',
    '.sk-registry__name', '.sk-registry__desc',
    '.sk-group__caret', '.sk-card__emoji',
    '.stat-value', '.ov-stat__value', '.health-step__number',
    '.nav-foot__ver', '.nav-badge',
  ].join(',');

  // ---- 翻译工具 -----------------------------------------------------------
  const PREFIX_SEPARATORS = [' ', ',', '.', ':', ')', '、'];

  function lookupByPrefix(trimmed) {
    for (const key in DICT) {
      if (trimmed === key) continue;
      for (const sep of PREFIX_SEPARATORS) {
        if (trimmed.startsWith(key + sep)) {
          return DICT[key] + trimmed.slice(key.length);
        }
      }
    }
    return null;
  }

  // 处理 "5 fields" / "2 layers" / "1 built-in" 这类 数字+单位 模式
  function lookupByNumericPrefix(trimmed) {
    const m = trimmed.match(/^(\d+)\s+(.+)$/);
    if (!m) return null;
    const unit = m[2];
    if (Object.prototype.hasOwnProperty.call(DICT, unit)) {
      return m[1] + ' ' + DICT[unit];
    }
    return null;
  }

  function lookupBySubstringReplace(trimmed) {
    let result = trimmed;
    let changed = false;
    // 按 key 长度降序排，让 "is bypass"（11 字符）排在 "bypass"（6 字符）
    // 前面，否则短 key 先替换会破坏长 key 的匹配。
    // 例：原始 "Sandbox posture is bypass" 必须先替换 "posture is bypass"
    // 或 "is bypass" 成"姿态旁路"，再单独替换 "Sandbox" → "沙箱"。
    // 之前 short-key-first 顺序会让 "bypass" 先翻成 "旁路"，把 "is bypass"
    // 模式破坏掉。
    const keys = Object.keys(DICT).sort((a, b) => b.length - a.length);
    for (const key of keys) {
      if (key.length < 3) continue;
      if (!result.includes(key)) continue;
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp('\\b' + escaped + '(?=\\W|$)', 'g');
      const before = result;
      result = result.replace(re, DICT[key]);
      if (result !== before) changed = true;
    }
    return changed ? result : null;
  }

  function lookup(text) {
    if (!text) return null;
    const trimmed = text.trim();
    if (!trimmed) return null;
    if (Object.prototype.hasOwnProperty.call(DICT, trimmed)) {
      return DICT[trimmed];
    }
    const prefixed = lookupByPrefix(trimmed);
    if (prefixed != null) return prefixed;
    const numeric = lookupByNumericPrefix(trimmed);
    if (numeric != null) return numeric;
    return lookupBySubstringReplace(trimmed);
  }

  // ---- 调试覆盖层（debug overlay） ----
  // 用 ?zh-debug=1 或 localStorage.zh-debug=1 启用：
  // 1) 给未翻译的 textNode 父元素加 data-zh-miss="1"（红框高亮）
  // 2) 在 console 输出按 selector 分组的 miss 报告
  // 3) 暴露 window.__OSQ_ZH_STATS__ 方便 Playwright 抓取
  let _missMarked = 0;
  let _missBySelector = Object.create(null);
  // 反向索引：DICT 的所有 value 集合，用于判断一个 textNode 是
  // 「已翻译的中文」还是「从未匹配过」。没有这个的话，第二次 walkAndTranslate
  // 会把上次翻成中文的 textNode 又当成 miss 上报。
  const _DICT_VALUES = new Set();
  for (const k in DICT) _DICT_VALUES.add(DICT[k]);
  function _isDebugEnabled() {
    try {
      if (location.search.indexOf('zh-debug=1') !== -1) return true;
      if (localStorage.getItem('zh-debug') === '1') return true;
    } catch (e) { /* localStorage 可能在隐私模式下不可用 */ }
    return false;
  }

  // 解决：句子被内联元素切成多个 textNode，整句 DICT 键无法匹配单 textNode 的问题。
  // 用法：取一个含内联元素的父节点，concat 所有 textNode 文本后做 lookup。
  // 注意：只用于「block overlay」决策，不直接修改 textNode。
  function getVirtualText(parentEl) {
    if (!parentEl) return '';
    const walker = document.createTreeWalker(parentEl, NodeFilter.SHOW_TEXT, null);
    let s = '';
    let n;
    while ((n = walker.nextNode())) s += n.textContent;
    return s.replace(/\s+/g, ' ').trim();
  }

  function _escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- 方块覆盖（block overlays） ----
  // 针对单一 textNode 翻译覆盖不到的结构化方块：整张卡片、整段说明、
  // 含内联 <code> 的句子。selector 匹配的元素会被传入 apply 回调，由回调
  // 自己决定如何翻译（可以重建 innerHTML、可以改叶子 textContent、可以走
  // 模板匹配）。每个 overlay 必须幂等（看到 data-zh-block-applied 就跳过）。
  const BLOCK_OVERLAIDS = [
    // ---- Skills 页面 ----
    {
      name: 'skills-metaskill-card',
      selector: '.sk-card--meta',
      apply: (card) => {
        if (card.getAttribute('data-zh-block-applied') === '1') return;
        const badge = card.querySelector('.sk-card__kind-badge');
        if (badge) {
          if (badge.textContent === 'META') badge.textContent = '元';
          else if (badge.textContent === 'SOP') badge.textContent = '流程';
        }
        const subLabel = card.querySelector('.sk-card__sub-label');
        if (subLabel && subLabel.textContent.trim() === 'uses') {
          subLabel.textContent = '使用';
        }
        card.setAttribute('data-zh-block-applied', '1');
      },
    },
    // Auto-Propose Settings 的 .sk-ap-toggle__hint 含内联 <code>，
    // 整句虚拟文本由 getVirtualText 重建，匹配后用 innerHTML 重建保留 <code>。
    {
      name: 'skills-ap-hint',
      selector: '.sk-ap-toggle__hint',
      apply: (hint) => {
        if (hint.getAttribute('data-zh-block-applied') === '1') return;
        const v = getVirtualText(hint);
        let html = null;
        // 模板：含内联 <code>，重建时把 codeText 注入到 <code> 标签里
        const m1 = v.match(/^Run on (.+?)\. Drives the meta-skill-creator DAG against your top co-occurrence patterns\.$/);
        if (m1) {
          html = '定时任务为 <code>' + _escHtml(m1[1]) + '</code>。基于你最高频的子技能共现模式驱动元技能创建器 DAG。';
        }
        if (!html && v === 'Piggyback on the memory-dream completion. Independent of the cron toggle.') {
          html = '跟随记忆梦境整合完成事件触发，与定时任务开关独立。';
        }
        const m2 = v.match(/^Promote only proposals that pass all gates and stay within the configured (.+?) risk ceiling\.$/);
        if (!html && m2) {
          html = '仅提升通过所有门控且风险等级不超过 <code>' + _escHtml(m2[1]) + '</code> 的提案。';
        }
        // skills.js 模板里写的是 "Low is the default"（大写 L），用 i 标志宽容
        const m3 = v.match(/^(low|medium|high) is the default\. Higher ceilings still run the static safety preflight and keep audit metadata\.$/i);
        if (!html && m3) {
          html = '默认风险等级为「' + (m3[1].toLowerCase() === 'low' ? '低' : m3[1].toLowerCase() === 'medium' ? '中' : '高') + '」。即使调高上限，仍会运行静态安全预检并保留审计元数据。';
        }
        if (html !== null) {
          hint.innerHTML = html;
        }
        hint.setAttribute('data-zh-block-applied', '1');
      },
    },
    // 技能对话框（点 MetaSkill 卡片后弹出）—— 段标题与子结构
    {
      name: 'skills-metaskill-dialog',
      selector: '#skill-detail-dialog .sk-dialog__body',
      apply: (body) => {
        if (body.getAttribute('data-zh-block-applied') === '1') return;
        body.querySelectorAll('.sk-dialog__section-title').forEach((t) => {
          const txt = t.textContent.trim();
          if (Object.prototype.hasOwnProperty.call(DICT, txt)) {
            t.textContent = DICT[txt];
          }
          // Composition (meta, 5 sub-skills) / Composition (meta_sop, 3 sub-skills)
          const m = txt.match(/^Composition \((meta|meta_sop),\s+(\d+)\s+sub-skills\)$/);
          if (m) {
            const kindZh = m[1] === 'meta_sop' ? '流程' : '元';
            t.textContent = '组合（' + kindZh + '，' + m[2] + ' 个子技能）';
          }
        });
        body.querySelectorAll('.sk-chip--trigger').forEach((c) => {
          // trigger chip 文本是用户自定义触发词，不强行翻译
          // 但 title="Sub-skills used by this meta-skill" 之类由 attribute 翻译覆盖
        });
        body.setAttribute('data-zh-block-applied', '1');
      },
    },
    // Auto-enable Audit 表格（弹出详情里的审计信息）
    {
      name: 'skills-audit-grid',
      selector: '.sk-audit-grid',
      apply: (grid) => {
        if (grid.getAttribute('data-zh-block-applied') === '1') return;
        grid.querySelectorAll('div > span:first-child').forEach((label) => {
          const txt = label.textContent.trim();
          if (Object.prototype.hasOwnProperty.call(DICT, txt)) {
            label.textContent = DICT[txt];
          }
        });
        const empty = grid.parentElement && grid.parentElement.querySelector('.sk-audit-empty');
        if (empty && Object.prototype.hasOwnProperty.call(DICT, empty.textContent.trim())) {
          empty.textContent = DICT[empty.textContent.trim()];
        }
        grid.setAttribute('data-zh-block-applied', '1');
      },
    },
    // 通用：所有 .sk-group__meta（OpenSquilla 用它做折叠组的副标题）
    {
      name: 'sk-group-meta-fallback',
      selector: '.sk-group__meta',
      apply: (el) => {
        if (el.getAttribute('data-zh-block-applied') === '1') return;
        const txt = el.textContent.trim();
        if (txt && Object.prototype.hasOwnProperty.call(DICT, txt)) {
          el.textContent = DICT[txt];
        }
        el.setAttribute('data-zh-block-applied', '1');
      },
    },
    // Overview / Health 页 "Ready, N optional setup items" 模板。
    // DICT 只有 "Ready" 一条，前缀匹配后留下 "3 optional setup items" 英文。
    // 这里匹配整段，整段重写。Health 页同样 pattern 出现两处：
    // 1) h2 副标题 #health-summary  2) 大状态下的 .health-score__summary
    // 3) Overview 面板的 .ov-stat__hint —— 三处 selector 都列。
    {
      name: 'overview-ready-hint',
      selector: '.ov-stat__hint, .health-score__summary, #health-summary',
      apply: (el) => {
        if (el.getAttribute('data-zh-block-applied') === '1') return;
        const m = el.textContent.trim().match(/^Ready,\s+(\d+)\s+optional setup items$/);
        if (m) {
          el.textContent = '就绪，' + m[1] + ' 个可选设置项';
        }
        el.setAttribute('data-zh-block-applied', '1');
      },
    },
  ];

  function applyBlockOverlays(root) {
    if (!root || !root.querySelectorAll) return;
    for (const ov of BLOCK_OVERLAIDS) {
      let nodes;
      try {
        nodes = root.querySelectorAll(ov.selector);
      } catch (e) {
        continue;
      }
      nodes.forEach((n) => {
        try { ov.apply(n); } catch (e) { /* 单个失败不影响其他 overlay */ }
      });
    }
  }

  // ---- 调试覆盖层（debug overlay） ----
  // 用 ?zh-debug=1 或 localStorage.zh-debug=1 启用：
  // 1) 给未翻译的 textNode 父元素加 data-zh-miss="1"（红框高亮）
  // 2) 在 console 输出按 selector 分组的 miss 报告
  // 3) 暴露 window.__OSQ_ZH_STATS__ 方便 Playwright 抓取
  // （_missMarked / _missBySelector / _DICT_VALUES / _isDebugEnabled 都在
  //  上方 helper 区定义，这里只放样式/UI 相关的实现。）


  function markMissedTextNodes(root) {
    if (!_isDebugEnabled()) return;
    if (!root || !root.querySelectorAll) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (shouldSkipTextElement(node.parentElement)) return NodeFilter.FILTER_REJECT;
        // 跳过已被方块覆盖的元素 —— 那些 textNode 是 overlay 写出的中文
        // 译文，本来就不在 DICT 里，不算 miss。
        if (node.parentElement && node.parentElement.closest('[data-zh-block-applied="1"]')) {
          return NodeFilter.FILTER_REJECT;
        }
        // 内容豁免：纯数字 / 版本号 / UUID / 单符号 即便在 <b>/<strong> 里也跳过
        if (_isNonTextualContent(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let n = walker.nextNode();
    while (n) {
      const trimmed = n.nodeValue.trim();
      // miss 判定：DICT 没这条 key  且  DICT 也没把这条作为 value（即不是
      // 上次翻译的产物）。前者排除「原本就不该翻」的；后者排除「已经翻成
      // 中文但被重复扫描」的。
      const isKey = Object.prototype.hasOwnProperty.call(DICT, trimmed);
      const isValue = _DICT_VALUES.has(trimmed);
      if (!isKey && !isValue) {
        const parent = n.parentElement;
        if (parent && !parent.hasAttribute('data-zh-miss')) {
          parent.setAttribute('data-zh-miss', '1');
          _missMarked++;
          // 按最近一个具名 class 分组
          const cls = (parent.className && parent.className.toString().split(/\s+/).filter(Boolean)[0]) || parent.tagName.toLowerCase();
          const snippet = trimmed.slice(0, 40);
          const key = cls + ' :: ' + snippet;
          _missBySelector[key] = (_missBySelector[key] || 0) + 1;
        }
      }
      n = walker.nextNode();
    }
    // 暴露给 Playwright / devtools
    window.__OSQ_ZH_STATS__ = {
      missMarked: _missMarked,
      missBySelector: _missBySelector,
      dictSize: Object.keys(DICT).length,
    };
  }

  function injectDebugStyles() {
    if (!_isDebugEnabled()) return;
    if (document.getElementById('zh-cn-debug-style')) return;
    const s = document.createElement('style');
    s.id = 'zh-cn-debug-style';
    s.textContent = `
      [data-zh-miss="1"] {
        outline: 2px dashed rgba(255, 80, 80, 0.8) !important;
        outline-offset: 1px;
        background: rgba(255, 80, 80, 0.08);
      }
      #zh-cn-debug-banner {
        position: fixed; top: 8px; right: 8px; z-index: 2147483647;
        background: #1f1f23; color: #fff; padding: 6px 12px;
        font: 12px/1.4 -apple-system, "PingFang SC", "Microsoft YaHei", system-ui;
        border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,.3);
        cursor: default;
      }
      #zh-cn-debug-banner b { color: #ff6464; }
    `;
    document.head.appendChild(s);
    const banner = document.createElement('div');
    banner.id = 'zh-cn-debug-banner';
    banner.textContent = 'zh-CN debug: 0 miss';
    document.body.appendChild(banner);
  }

  function updateDebugBanner() {
    if (!_isDebugEnabled()) return;
    const banner = document.getElementById('zh-cn-debug-banner');
    if (banner) banner.innerHTML = 'zh-CN debug: <b>' + _missMarked + '</b> miss · DICT ' + Object.keys(DICT).length;
  }

  function reportDebug() {
    if (!_isDebugEnabled()) return;
    try {
      console.group('[zh-CN] 调试报告');
      console.log('DICT size:', Object.keys(DICT).length);
      console.log('miss marked:', _missMarked);
      const entries = Object.entries(_missBySelector).sort((a, b) => b[1] - a[1]);
      console.table(entries.map(([k, v]) => ({ snippet: k, count: v })));
      console.groupEnd();
    } catch (e) { /* noop */ }
  }

  // 看起来不像自然语言的 textNode：纯数字 / 版本号 / UUID / 单符号 / 路径。
  // 这些即使在 <b>/<strong> 里也跳过，避免把行号 "184"、版本 "v0.3.1"、
  // UUID "aae5ada7-..."、单符号 "✓"/"✗"/"▾" 当成未翻译 miss 上报。
  function _isNonTextualContent(s) {
    const t = s.trim();
    if (!t) return true;
    // 单字符符号
    if (/^[✓✗▾▸►◀↑↓←→•·※☆★○●□■△▽]+$/.test(t)) return true;
    // 纯数字（允许空格、连字符、点、下划线、斜杠、加号、井号 —— 这些是版本号、
    // 行号范围、路径、commit hash 的常见字符）
    if (/^[\d\s.\-_/+,#:]+$/.test(t) && /\d/.test(t)) return true;
    // UUID / 长 hex（>= 8 位连续 hex）
    if (/^[a-f0-9]{8}-?[a-f0-9]{4}-?[a-f0-9]{4}-?[a-f0-9]{4}-?[a-f0-9]{12}$/i.test(t)) return true;
    if (/^[a-f0-9]{8,}$/i.test(t)) return true;
    return false;
  }

  function shouldSkipTextElement(el) {
    if (!el || !el.closest) return false;
    return el.closest(SKIP_SELECTOR) != null;
  }

  function shouldSkipAttrElement(el) {
    if (!el || !el.closest) return false;
    return el.closest(SKIP_ATTR_SELECTOR) != null;
  }

  function translateTextNode(node) {
    if (!node || !node.nodeValue) return false;
    const translated = lookup(node.nodeValue);
    if (translated != null && translated !== node.nodeValue.trim()) {
      const original = node.nodeValue;
      const match = original.match(/^(\s*)([\s\S]*?)(\s*)$/);
      const lead = match ? match[1] : '';
      const trail = match ? match[3] : '';
      node.nodeValue = lead + translated + trail;
      return true;
    }
    return false;
  }

  function translateAttribute(el, attr) {
    if (!el || !el.hasAttribute || !el.hasAttribute(attr)) return false;
    const original = el.getAttribute(attr);
    const translated = lookup(original);
    if (translated != null) {
      el.setAttribute(attr, translated);
      return true;
    }
    return false;
  }

  // ---- 扫描并翻译 ---------------------------------------------------------
  function walkAndTranslate(root) {
    if (!root || !root.querySelectorAll) return;

    applyBlockOverlays(root);
    // miss 标记必须在 textNode 翻译之前做，否则看到的是已翻译的 Chinese
    // 文本（不再匹配 DICT），会把「已翻译」误报为「未命中」。
    markMissedTextNodes(root);

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (shouldSkipTextElement(node.parentElement)) return NodeFilter.FILTER_REJECT;
        // 内容豁免：<strong>184</strong> 这种纯数字行号不翻
        if (_isNonTextualContent(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const touched = [];
    let n;
    while ((n = walker.nextNode())) touched.push(n);
    touched.forEach(translateTextNode);

    const all = root.querySelectorAll('[title],[placeholder],[aria-label]');
    all.forEach((el) => {
      if (shouldSkipAttrElement(el)) return;
      translateAttribute(el, 'title');
      translateAttribute(el, 'placeholder');
      translateAttribute(el, 'aria-label');
    });

    if (document.documentElement.lang !== 'zh-CN' && document.documentElement.lang.toLowerCase().startsWith('en')) {
      document.documentElement.lang = 'zh-CN';
    }
    if (document.title && document.title.trim() === 'OpenSquilla Control') {
      document.title = 'OpenSquilla 控制台';
    }
    updateDebugBanner();
  }

  // ---- MutationObserver 处理动态内容 -------------------------------------
  let _scheduled = false;
  function scheduleTranslate() {
    if (_scheduled) return;
    _scheduled = true;
    requestAnimationFrame(() => {
      _scheduled = false;
      try { walkAndTranslate(document.body); } catch (e) { /* noop */ }
    });
  }

  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'childList' && m.addedNodes.length > 0) { scheduleTranslate(); break; }
      if (m.type === 'attributes' && (m.attributeName === 'title' || m.attributeName === 'placeholder' || m.attributeName === 'aria-label')) {
        scheduleTranslate(); break;
      }
      if (m.type === 'characterData') { scheduleTranslate(); break; }
    }
  });

  function start() {
    if (!document.body) {
      setTimeout(start, 10);
      return;
    }
    injectDebugStyles();
    walkAndTranslate(document.body);
    reportDebug();
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['title', 'placeholder', 'aria-label'],
      characterData: true,
    });

    window.addEventListener('hashchange', scheduleTranslate);
    window.addEventListener('popstate', scheduleTranslate);

    setTimeout(() => { try { walkAndTranslate(document.body); } catch (e) {} }, 1000);
    setTimeout(() => { try { walkAndTranslate(document.body); reportDebug(); } catch (e) {} }, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
