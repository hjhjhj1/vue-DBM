<!-- 布局头部 -->
<template>
  <div class="layout-header">
    <el-row>
      <el-col :xs="10" :sm="12" :md="14" :lg="16" :xl="18">
        <div class="system-info">
          <img class="logo" src="@/assets/logo.png">
          <span class="title">Database Manager</span>
        </div>
      </el-col>
      <el-col v-if="isLogin" :xs="14" :sm="12" :md="10" :lg="8" :xl="6">
        <div class="system-user">
          <div class="tools">
            <el-tooltip :content="theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'" placement="bottom">
              <span class="theme-toggle" @click="toggleTheme">
                <svg v-if="theme === 'dark'" class="icon-sun" viewBox="0 0 24 24" width="20" height="20">
                  <path fill="currentColor" d="M12 18a6 6 0 1 0-6-6 6.006 6.006 0 0 0 6 6Zm0-10a4 4 0 1 1-4 4 4 4 0 0 1 4-4Zm0-6a1 1 0 0 1 1 1v2a1 1 0 0 1-2 0V3a1 1 0 0 1 1-1Zm0 18a1 1 0 0 1 1 1v2a1 1 0 0 1-2 0v-2a1 1 0 0 1 1-1ZM4.22 5.636a1 1 0 0 1 1.414 0l1.414 1.414a1 1 0 0 1-1.414 1.414L4.22 7.05a1 1 0 0 1 0-1.414Zm12.728 12.728a1 1 0 0 1 1.414 0l1.414 1.414a1 1 0 0 1-1.414 1.414l-1.414-1.414a1 1 0 0 1 0-1.414ZM1 13a1 1 0 0 1 0-2h2a1 1 0 0 1 0 2H1Zm18 0a1 1 0 0 1 0-2h2a1 1 0 0 1 0 2h-2ZM5.636 19.778a1 1 0 0 1 0-1.414l1.414-1.414a1 1 0 0 1 1.414 1.414L7.05 19.778a1 1 0 0 1-1.414 0Zm12.728-12.728a1 1 0 0 1 0-1.414l1.414-1.414a1 1 0 1 1 1.414 1.414l-1.414 1.414a1 1 0 0 1-1.414 0Z"/>
                </svg>
                <svg v-else class="icon-moon" viewBox="0 0 24 24" width="20" height="20">
                  <path fill="currentColor" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"/>
                </svg>
              </span>
            </el-tooltip>
          </div>
          <el-dropdown @command="userCommand">
            <span class="userinfo-inner">
              <img :src="avatar" /> {{name}}
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="usercenter">个人中心</el-dropdown-item>
              <el-dropdown-item divided command="logout">注销登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
export default {
  name: "header",
  components: {},
  data() {
    return {};
  },
  props: {},
  computed: {
    ...mapGetters(["avatar", "name", "introduction", "isLogin", "theme"])
  },
  methods: {
    userCommand(command) {
      switch (command) {
        case "usercenter":
          break;
        case "logout":
          this.$store.dispatch("LogOut").then(() => location.reload());
          break;
      }
    },
    toggleTheme() {
      this.$store.dispatch("toggleTheme");
    }
  },
  watch: {},
  created() {}
};
</script>

<style lang="less" scoped>
.layout-header {
  position: absolute;
  width: 100%;
  background: var(--color-bg-header);
  line-height: 64px;
  height: 64px;
  top: 0;
  .system-info {
    text-align: left;
    .logo {
      width: 40px;
      height: 40px;
      border-radius: 50px;
      margin-top: 12px;
      margin-left: 20px;
      margin-right: 10px;
      float: left;
      position: relative;
    }
    .title {
      font-size: 18px;
      font-weight: bold;
      color: var(--color-text-header);
      line-height: 64px;
    }
  }
  .system-user {
    text-align: right;
    float: right;
    padding-right: 16px;
    .userinfo-inner {
      color: var(--color-text-header);
      font-size: 16px;
      cursor: pointer;
      img {
        width: 40px;
        height: 40px;
        border-radius: 20px;
        margin: 10px 0px 10px 10px;
        float: right;
      }
    }
    .tools {
      float: left;
      padding-right: 16px;
      .theme-toggle {
        cursor: pointer;
        display: inline-block;
        line-height: 64px;
        vertical-align: middle;
        svg {
          fill: var(--color-text-header);
          color: var(--color-text-header);
          transition: transform 0.3s ease, color 0.3s ease, fill 0.3s ease;
          vertical-align: middle;
        }
        &:hover svg {
          fill: var(--color-primary);
          color: var(--color-primary);
          transform: rotate(180deg);
        }
      }
    }
  }
}
</style>