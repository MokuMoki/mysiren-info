// 华语 (Simplified Chinese), about namespace: the About page (js/pages/about.js) and the profile card
// (js/profile.js). Draft translation, to be reviewed by a native speaker. <name>…</name> wraps a link; the
// link's words are translated, its address is not. The verification labels in about.facts.3 follow
// locales/zh/core.js (verify.*).
export default {
  'about.tab': '关于',
  'about.title': '关于 MySiren Info',
  'about.sub': '本站是什么、数据从哪里来，以及由谁运营。',
  'about.intro': 'MySiren Info 是非官方的记录，收录在马来西亚出现过的每一则 MySiren 小区广播警报：每则警报何时到达、确切的文字、警报级别，以及覆盖的范围。数据是公开的：所有警报都在 <json>alerts.json</json> 中，代码和数据都放在 <github>GitHub</github> 上。',

  'about.me.title': '关于我',
  'about.me.body': 'MySiren Info 由马来西亚的一个人建立和运营。',
  'about.apps.title': '我的其他项目',
  'about.apps.airmalaysia': '马来西亚的空气质量，每小时为环境局全部 68 个监测站重新计算，同时显示马来西亚空气污染指数（API）和美国空气质量指数（US AQI），并附有换算工具和关于数值如何平均的简短说明。',

  'about.facts.title': '真实性',
  'about.facts.intro': '我已尽力确保本站每一则警报都真实无误，并且清楚说明每项细节的出处及其可信程度。做法如下：',
  'about.facts.1': '每则警报都有证据支持：至少一张来自真实手机的截图或一份广播原始数据（adb）。没有证据的警报不会发布。',
  'about.facts.2': '警报文字完全照手机显示的内容复制，包括“?”、下划线和空格等奇怪字符。从不更正、翻译或整理。',
  'about.facts.3': '每则警报都会显示核对方式：已核实 · 广播原始数据、已核实 · 设备核对、未核实 · 多张截图，或未核实 · 单张截图。',
  'about.facts.4': '警报级别只使用官方英文名称。其他语言的标题会按手机显示的样子列出，但绝不当作级别使用。',
  'about.facts.5': '手机不会收到目标区域。区域来自消息措辞、官方声明或收到警报的地点，每个区域都会注明出处。仅属推测的区域以虚线轮廓绘制。没有任何资料提到区域时，页面会显示“未说明”。',
  'about.facts.6': '时间以马来西亚时间显示，精确程度以已知为限：精确到秒、精确到分钟、大约（~）或只有日期。',
  'about.facts.7': '警报的原因会链接到其出处的新闻报道或官方声明。',
  'about.facts.8': '“我也收到了”的数字由用户自行报告，未经核实，并在地图上如此标注。',
  'about.facts.9': '警报记录的每一项改动在发布前都会由脚本检查，完整的修改历史公开在 GitHub 上。',

  'about.privacy.title': '隐私',
  'about.privacy.intro': 'MySiren Info 尽可能少地收集关于你的资料。',
  'about.privacy.1': '没有账号、Cookie、分析工具、追踪器或广告。',
  'about.privacy.2': '如果你在主题菜单中选择浅色或深色，或在页面底部选择语言，你的浏览器会在你的设备上记住这个选择。默认主题“跟随系统”不会保存任何内容。在你选择语言之前，本站会依照浏览器的语言设置，也不会保存任何内容。',
  'about.privacy.3': '指南会根据浏览器已经公开的信息推测你的手机品牌。推测结果只留在你的浏览器中，绝不会发送到任何地方。',
  'about.privacy.4': '指南中的 iPhone 和安卓模拟手机会显示你当前的时间，在浏览器允许时也会显示电池电量。两者都只留在你的浏览器中。天气小组件会向 <meteo>Open-Meteo</meteo> 查询一个马来西亚城市的天气：离为你提供服务的 Cloudflare 数据中心最近的城市，或吉隆坡。本站绝不使用浏览器的定位，但 Open-Meteo 会看到你的 IP 地址，与浏览器连接的任何网站一样。',
  'about.privacy.5': '“我也收到了”会询问你所在的州，然后在 <abacus>Abacus</abacus> 上为该警报和该州的公开计数器加一。不会发送关于你的任何其他信息。你的浏览器也会保存一条小记录，表示你已报告过，因此 7 天内不会再询问你。它只留在你的设备上，清除本站的数据即可删除。',
  'about.privacy.6': '提交表格由 <tally>Tally</tally> 运营。表格只收集你上传和输入的内容，包括选填的电子邮件，方便我跟进。提交内容会在 30 天内从 Tally 删除，包括原始截图、原始输出和你的电子邮件。只保留警报页面上公开的细节，截图在发布前都会裁剪到只剩警报。',
  'about.privacy.7': '预览警报时，声音和语音都在你的浏览器内播放。不会发送任何内容。',
  'about.privacy.8': '负责传送本站的 Cloudflare 会像任何网站主机一样看到你的连接。MySiren Info 不会保存这些信息。',
  'about.privacy.9': '指向其他网站的链接，例如新闻文章、Reddit 或 GitHub，会带你前往那些网站，届时适用它们自己的隐私政策。',

  'about.disclaimers.title': '免责声明',
  'about.disclaimers.1': 'MySiren Info 是非官方记录，仅供参考和学习。它不是警报服务：请始终以手机上的警报和官方来源为准。',
  'about.disclaimers.2': '紧急情况下的官方信息和指示，请以 MCMC、NADMA、警方、消防与救援局及其他当局为准。',
  'about.disclaimers.3': 'MySiren Info 由人手更新，可能会延迟、不完整或有误。警报实际到达的地方可能比这里显示的多或少。',
  'about.disclaimers.4': '设置指南和模拟手机都按各款手机的样子绘制，但菜单会因型号和软件版本而不同。如果你的手机看起来不一样，请在设置中搜索“紧急警报”或“emergency alerts”。',
  'about.disclaimers.5': 'MySiren Info 对发布的内容尽合理谨慎，但对于因使用本站或其数据而直接或间接引起的任何损失、伤害或损害，概不负责。',
  'about.disclaimers.6': 'MySiren Info 是独立的非商业项目，与 MCMC、NADMA、任何电讯网络、任何手机厂商或本站提及的任何其他机构均无关联，也未获其认可。',
  'about.disclaimers.7': '本站按现状提供，不保证准确、完整或随时可用。本站链接的其他网站不受 MySiren Info 控制。',

  'about.ai.title': 'AI 声明',
  'about.ai.1': 'MySiren Info 是使用 Anthropic 开发的 AI 模型 Claude 建立的。大部分代码和初稿由它协助撰写，之后经过反复、仔细的修改，让你看到的内容实用、易懂、易用。',
  'about.ai.2': '本站没有任何警报是捏造的。每则警报都来自真实手机，文字完全照原样复制，每个原因都附有出处。',
  'about.ai.3': '我有编程和软件工程的基础，但我的职业是 IT 管理和 IT 基础设施。AI 让我能建立这样规模的网站；决定网站该说什么，并检查内容是否正确，仍然是我的工作。',

  'about.attrib.title': '署名',
  'about.attrib.alerts.title': '警报文字',
  'about.attrib.alerts': '警报文字转载自 MCMC 与 NADMA 发出的官方 MySiren 小区广播。措辞归发出警报的机构所有。',
  'about.attrib.shots.title': '截图',
  'about.attrib.shots': '部分截图由他人公开分享，经注明出处后使用。每张截图都在其警报页面的“来源”下注明出处。如果其中有你的截图，而你希望更改署名方式或将其移除，请发送电子邮件至 {email}。',
  'about.attrib.map.title': '地图数据',
  'about.attrib.map': '州界来自 <gb>geoBoundaries</gb>（OpenStreetMap），采用 Open Database License 1.0 授权。© OpenStreetMap 贡献者。',
  'about.attrib.weather.title': '天气数据',
  'about.attrib.weather': '指南模拟手机中的天气来自 <meteo>Open-Meteo</meteo>，采用 CC BY 4.0 授权。',
  'about.attrib.licence.title': '许可',
  'about.attrib.licence': '警报记录（<json>alerts.json</json>）采用 CC BY 4.0 授权，网站代码采用 MIT 授权。如重复使用数据，请注明来自 MySiren Info。',

  // Profile card (js/profile.js). Names are not translated.
  'profile.avatar_alt': 'MokuMoki 的头像：《孤独摇滚！》中后藤一里（小孤独）的画像',
  'profile.photo_alt': 'Cheng Wei Lun 的照片',
  'profile.role.front': 'MySiren Info 创建者',
  'profile.role.back': 'IT 管理员',
  'profile.kofi': '在 Ko-fi 上支持',
  'profile.new_tab': '（在新标签页中打开）',
  'profile.hint': '轻点或点击卡片，认识名字背后的人。',
};
