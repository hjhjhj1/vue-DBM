<!-- 左侧菜单栏 -->
<template>
  <el-scrollbar class="el-scrollbar">
    <el-menu mode="vertical" :show-timeout="200" router :default-active="$route.path" @open="resizeWidth" @close="resizeWidth">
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
    ...mapGetters(["permissionRouters"])
  },
  methods: {}
};
</script>
<style lang="less">
.el-scrollbar {
  height: 100%;
  background-color: var(--color-bg-sidebar);
}

.el-menu {
  border-right: none !important;
  background-color: var(--color-bg-sidebar) !important;
}

.el-menu-item,
.el-submenu__title {
  color: var(--color-text-sidebar) !important;
  background-color: var(--color-bg-sidebar) !important;
  height: 50px;
  line-height: 50px;
}

.el-menu-item:hover,
.el-submenu__title:hover {
  background-color: var(--color-bg-hover) !important;
}

.el-menu-item.is-active {
  color: var(--color-text-active) !important;
  background-color: var(--color-bg-active) !important;
}

.el-submenu .el-menu {
  background-color: var(--color-bg-sidebar) !important;
}

.el-submenu .el-menu-item {
  background-color: var(--color-bg-sidebar) !important;
  min-width: 200px !important;
}

.el-submenu .el-menu-item:hover {
  background-color: var(--color-bg-hover) !important;
}

.el-submenu .el-menu-item.is-active {
  background-color: var(--color-bg-active) !important;
}

.el-submenu.is-opened > .el-submenu__title {
  color: var(--color-text-sidebar) !important;
}

.el-menu--collapse .el-submenu__icon-arrow {
  display: none;
}

.el-menu--popup {
  background-color: var(--color-bg-sidebar) !important;
}

.el-menu--popup .el-menu-item,
.el-menu--popup .el-submenu__title {
  background-color: var(--color-bg-sidebar) !important;
}
</style>