// app.js
App({
  globalData: {
    // ⚠️ 请替换为你自己的云开发环境 ID（见 README「本地部署」一节）
    envId: 'YOUR_CLOUD_ENV_ID'
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
      return;
    }
    wx.cloud.init({
      env: this.globalData.envId,
      traceUser: true
    });
  }
});
