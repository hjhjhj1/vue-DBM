/*
 * @Author: calebman 
 * @Date: 2018-05-09 09:30:02 
 * @Last Modified by: calebman
 * @Last Modified time: 2018-05-11 12:38:10
 */
import { constantRouterMap, asyncRouterMap } from '@/router/routes';
const app = {
  state: {
    routerLoading: false, //路由的loading过渡
    routers: constantRouterMap, //路由表 用于生成左侧菜单
    addRouters: [], //获取到的路由
    theme: 'light' // 当前主题: light | dark
  },
  mutations: {
    //修改路由loading状态
    UPDATE_ROUTER_LOADING(state, status) {
      state.routerLoading = status
    },
    SET_ROUTERS: (state, routers) => {
      state.addRouters = routers;
      state.routers = constantRouterMap.concat(routers);
    },
    SET_THEME: (state, theme) => {
      state.theme = theme;
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        localStorage.setItem('dbm-theme', theme);
      } catch (e) {
        console.warn('Cannot save theme to localStorage:', e);
      }
    }
  },
  actions: {
    GenerateRoutes({ commit }, data) {
      return new Promise(resolve => {
        const { roles } = data;
        let accessedRouters = [];
        accessedRouters = filterAsyncRouter(asyncRouterMap, roles);
        commit('SET_ROUTERS', accessedRouters);
        resolve(accessedRouters);
      })
    },
    initTheme({ commit }) {
      let savedTheme = null;
      try {
        savedTheme = localStorage.getItem('dbm-theme');
      } catch (e) {
        console.warn('Cannot read theme from localStorage:', e);
      }
      
      if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        commit('SET_THEME', savedTheme);
        return savedTheme;
      }
      
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const theme = prefersDark ? 'dark' : 'light';
      commit('SET_THEME', theme);
      return theme;
    },
    toggleTheme({ commit, state }) {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      commit('SET_THEME', newTheme);
      return newTheme;
    },
    setTheme({ commit }, theme) {
      if (theme === 'light' || theme === 'dark') {
        commit('SET_THEME', theme);
      }
    }
  }
}

/**
 * 通过meta.role判断是否与当前用户权限匹配
 * @param roles
 * @param route
 */
function hasPermission(roles, route) {
  if (route.meta && route.meta.roles) {
    return roles.some(role => route.meta.roles.indexOf(role) >= 0);
  } else {
    return true;
  }
}

/**
 * 递归过滤异步路由表，返回符合用户角色权限的路由表
 * @param asyncRouterMap
 * @param roles
 */
function filterAsyncRouter(asyncRouterMap, roles) {
  const accessedRouters = asyncRouterMap.filter(route => {
    if (hasPermission(roles, route)) {
      if (route.children && route.children.length) {
        route.children = filterAsyncRouter(route.children, roles);
      }
      return true;
    }
    return false;
  });
  return accessedRouters;
}

export default app
