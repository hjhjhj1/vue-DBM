<!-- 左侧菜单栏 -->
<template>
  <el-scrollbar class="el-scrollbar">
    <el-menu mode="vertical" :show-timeout="200" router :default-active="$route.path" @open="resizeWidth" @close="resizeWidth" :background-color="menuBgColor" :text-color="menuTextColor" :active-text-color="menuActiveTextColor">
      <sidebar-item :routes="permissionRouters"></sidebar-item>
    </el-menu>
  </el-scrollbar>
</template>

<script>
import { mapGetters } from "vuex";
import sidebarItem from "./sidebar-item";

export default {
  name: "sidebar",
  components: { sidebarItem },
  data() {
    return {
      top: 0,
      width: "200px"
    };
  },
  computed: {
    ...mapGetters(["permissionRouters", "theme"]),
    menuBgColor() {
      return this.theme === 'dark' ? '#1f1f1f' : '#ffffff';
    },
    menuTextColor() {
      return this.theme === 'dark' ? '#a3a6ad' : '#304156';
    },
    menuActiveTextColor() {
      return '#409EFF';
    }
  },
  methods: {}
};
</script>
<style lang="less" scoped>
.el-scrollbar {
  height: 100%;
  background-color: var(--color-bg-sidebar);
}
</style>