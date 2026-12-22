/**
 * 云函数 checkText —— 轻量内容安全检测（只做这一件事）
 * 入参: { text: string }
 * 返回: { pass: boolean, suggest: 'pass'|'review'|'risky', label?: number }
 *
 * 依据（2026-12-22 核实）：微信开放文档 msgSecCheck v2：
 *   cloud.openapi.security.msgSecCheck({ content, version: 2, scene: 2, openid })
 *   - version 必填=2；scene 2=评论场景（适合用户提交的描述）
 *   - openid 必填，需用户近2小时访问过小程序
 *   - 未发布小程序每日上限 100 次；已发布 200 万次/日
 * 注意：本函数只做输入检测，不生成内容、不存数据，天然避开上次的依赖坑。
 */
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV, timeout: 10000 });

exports.main = async (event) => {
  const text = (event && event.text ? String(event.text) : '').trim();
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;

  if (!text) return { pass: true, suggest: 'pass' };
  if (!openid) return { pass: true, suggest: 'pass' }; // 取不到 openid 时不阻断，避免误伤

  try {
    const res = await cloud.openapi.security.msgSecCheck({
      content: text.slice(0, 2500), // 官方上限 2500 字
      version: 2,
      scene: 2,
      openid
    });

    const result = (res && res.result) || {};
    const suggest = result.suggest || (result.result && result.result.suggest) || 'pass';
    return {
      pass: suggest !== 'risky',
      suggest,
      label: result.label || (result.detail && result.detail[0] && result.detail[0].label)
    };
  } catch (err) {
    // 检测服务异常时默认放行，但记录日志，避免用户 completely 卡住
    console.error('msgSecCheck error:', err && err.errMsg ? err.errMsg : err);
    return { pass: true, suggest: 'pass', checkError: true };
  }
};
