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
                <i :class="theme === 'dark' ? 'el-icon-sunny' : 'el-icon-moon'"></i>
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
        i {
          font-size: 20px;
          color: var(--color-text-header);
          transition: transform 0.3s ease, color 0.3s ease;
        }
        &:hover i {
          color: var(--color-primary);
          transform: rotate(180deg);
        }
      }
    }
  }
}
</style>