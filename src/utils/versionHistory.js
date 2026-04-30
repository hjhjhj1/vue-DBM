import deepClone from './deepClone.js';
import { getToken } from './auth';
import moment from 'moment';

const STORAGE_KEY_PREFIX = 'dbm_version_';
const MAX_VERSIONS = 20;

function generateVersionId() {
  return 'v_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function utf8ToB64(str) {
  return window.btoa(unescape(encodeURIComponent(str)));
}

function getStorageKey(tableName) {
  return STORAGE_KEY_PREFIX + utf8ToB64(tableName);
}

function getCurrentUser() {
  return 'Admin';
}

export function createVersion(tableName, cols, tableData, description = '自动保存') {
  return {
    versionId: generateVersionId(),
    versionNumber: 0,
    tableName: tableName,
    savedAt: moment().format('YYYY-MM-DD HH:mm:ss'),
    savedAtTimestamp: Date.now(),
    savedBy: getCurrentUser(),
    description: description,
    data: {
      cols: deepClone(cols),
      tableData: deepClone(tableData)
    },
    stats: {
      rowsCount: tableData ? tableData.length : 0,
      colsCount: cols ? cols.length : 0
    }
  };
}

export function saveVersion(tableName, cols, tableData, description) {
  const version = createVersion(tableName, cols, tableData, description);
  const versions = getVersions(tableName);
  
  version.versionNumber = versions.length + 1;
  
  versions.unshift(version);
  
  if (versions.length > MAX_VERSIONS) {
    versions.splice(MAX_VERSIONS);
  }
  
  const storageKey = getStorageKey(tableName);
  try {
    localStorage.setItem(storageKey, JSON.stringify(versions));
  } catch (e) {
    console.warn('版本历史存储失败:', e);
    if (versions.length > 10) {
      versions.splice(10);
      try {
        localStorage.setItem(storageKey, JSON.stringify(versions));
      } catch (e2) {
        console.error('版本历史存储最终失败:', e2);
      }
    }
  }
  
  return version;
}

export function getVersions(tableName) {
  const storageKey = getStorageKey(tableName);
  try {
    const data = localStorage.getItem(storageKey);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn('读取版本历史失败:', e);
  }
  return [];
}

export function getVersion(tableName, versionId) {
  const versions = getVersions(tableName);
  return versions.find(v => v.versionId === versionId);
}

export function deleteVersion(tableName, versionId) {
  const versions = getVersions(tableName);
  const index = versions.findIndex(v => v.versionId === versionId);
  if (index > -1) {
    versions.splice(index, 1);
    const storageKey = getStorageKey(tableName);
    try {
      localStorage.setItem(storageKey, JSON.stringify(versions));
    } catch (e) {
      console.warn('删除版本失败:', e);
    }
    return true;
  }
  return false;
}

export function clearVersions(tableName) {
  const storageKey = getStorageKey(tableName);
  localStorage.removeItem(storageKey);
}

function deepCompare(obj1, obj2) {
  if (obj1 === obj2) return true;
  
  if (obj1 === null || obj2 === null) return false;
  
  if (typeof obj1 !== typeof obj2) return false;
  
  if (obj1 instanceof Date && obj2 instanceof Date) {
    return obj1.getTime() === obj2.getTime();
  }
  
  if (typeof obj1 === 'object') {
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    
    if (keys1.length !== keys2.length) return false;
    
    for (const key of keys1) {
      if (!keys2.includes(key)) return false;
      if (!deepCompare(obj1[key], obj2[key])) return false;
    }
    return true;
  }
  
  return false;
}

function getType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

export function diffVersions(version1, version2) {
  if (!version1 || !version2) return null;
  
  const data1 = version1.data;
  const data2 = version2.data;
  
  const result = {
    cols: {
      added: [],
      removed: [],
      modified: [],
      unchanged: []
    },
    rows: {
      added: [],
      removed: [],
      modified: [],
      unchanged: []
    },
    summary: {
      totalChanges: 0,
      colsChanges: 0,
      rowsChanges: 0
    }
  };
  
  const cols1 = data1.cols || [];
  const cols2 = data2.cols || [];
  
  const colMap1 = {};
  const colMap2 = {};
  
  cols1.forEach((col, index) => {
    const key = col.columnName || `col_${index}`;
    colMap1[key] = { ...col, _originalIndex: index };
  });
  
  cols2.forEach((col, index) => {
    const key = col.columnName || `col_${index}`;
    colMap2[key] = { ...col, _originalIndex: index };
  });
  
  const allColKeys = new Set([...Object.keys(colMap1), ...Object.keys(colMap2)]);
  
  allColKeys.forEach(key => {
    const in1 = colMap1[key];
    const in2 = colMap2[key];
    
    if (in1 && !in2) {
      result.cols.removed.push({
        key,
        oldValue: in1,
        newValue: null
      });
    } else if (!in1 && in2) {
      result.cols.added.push({
        key,
        oldValue: null,
        newValue: in2
      });
    } else {
      if (deepCompare(in1, in2)) {
        result.cols.unchanged.push({
          key,
          oldValue: in1,
          newValue: in2
        });
      } else {
        const changes = [];
        const colKeys = new Set([...Object.keys(in1), ...Object.keys(in2)]);
        colKeys.forEach(ck => {
          if (!deepCompare(in1[ck], in2[ck])) {
            changes.push({
              field: ck,
              oldValue: in1[ck],
              newValue: in2[ck]
            });
          }
        });
        result.cols.modified.push({
          key,
          oldValue: in1,
          newValue: in2,
          changes
        });
      }
    }
  });
  
  const rows1 = data1.tableData || [];
  const rows2 = data2.tableData || [];
  
  const hasId = rows1.length > 0 && rows1[0].hasOwnProperty('id');
  
  if (hasId) {
    const rowMap1 = {};
    const rowMap2 = {};
    
    rows1.forEach((row, index) => {
      rowMap1[row.id] = { ...row, _originalIndex: index };
    });
    
    rows2.forEach((row, index) => {
      rowMap2[row.id] = { ...row, _originalIndex: index };
    });
    
    const allRowIds = new Set([...Object.keys(rowMap1), ...Object.keys(rowMap2)]);
    
    allRowIds.forEach(id => {
      const in1 = rowMap1[id];
      const in2 = rowMap2[id];
      
      if (in1 && !in2) {
        result.rows.removed.push({
          id,
          oldIndex: in1._originalIndex,
          newIndex: -1,
          oldValue: in1,
          newValue: null
        });
      } else if (!in1 && in2) {
        result.rows.added.push({
          id,
          oldIndex: -1,
          newIndex: in2._originalIndex,
          oldValue: null,
          newValue: in2
        });
      } else {
        if (deepCompare(in1, in2)) {
          result.rows.unchanged.push({
            id,
            oldIndex: in1._originalIndex,
            newIndex: in2._originalIndex,
            oldValue: in1,
            newValue: in2
          });
        } else {
          const changes = [];
          const rowKeys = new Set([...Object.keys(in1), ...Object.keys(in2)]);
          rowKeys.forEach(rk => {
            if (rk !== '_originalIndex' && !deepCompare(in1[rk], in2[rk])) {
              changes.push({
                field: rk,
                oldValue: in1[rk],
                newValue: in2[rk]
              });
            }
          });
          result.rows.modified.push({
            id,
            oldIndex: in1._originalIndex,
            newIndex: in2._originalIndex,
            oldValue: in1,
            newValue: in2,
            changes
          });
        }
      }
    });
  } else {
    const maxLen = Math.max(rows1.length, rows2.length);
    
    for (let i = 0; i < maxLen; i++) {
      const row1 = rows1[i];
      const row2 = rows2[i];
      
      if (row1 && !row2) {
        result.rows.removed.push({
          id: `row_${i}`,
          oldIndex: i,
          newIndex: -1,
          oldValue: row1,
          newValue: null
        });
      } else if (!row1 && row2) {
        result.rows.added.push({
          id: `row_${i}`,
          oldIndex: -1,
          newIndex: i,
          oldValue: null,
          newValue: row2
        });
      } else {
        if (deepCompare(row1, row2)) {
          result.rows.unchanged.push({
            id: `row_${i}`,
            oldIndex: i,
            newIndex: i,
            oldValue: row1,
            newValue: row2
          });
        } else {
          const changes = [];
          const rowKeys = new Set([...Object.keys(row1), ...Object.keys(row2)]);
          rowKeys.forEach(rk => {
            if (!deepCompare(row1[rk], row2[rk])) {
              changes.push({
                field: rk,
                oldValue: row1[rk],
                newValue: row2[rk]
              });
            }
          });
          result.rows.modified.push({
            id: `row_${i}`,
            oldIndex: i,
            newIndex: i,
            oldValue: row1,
            newValue: row2,
            changes
          });
        }
      }
    }
  }
  
  result.summary.colsChanges = 
    result.cols.added.length + 
    result.cols.removed.length + 
    result.cols.modified.length;
  
  result.summary.rowsChanges = 
    result.rows.added.length + 
    result.rows.removed.length + 
    result.rows.modified.length;
  
  result.summary.totalChanges = 
    result.summary.colsChanges + result.summary.rowsChanges;
  
  return result;
}

export function formatValue(value, maxLength = 50) {
  if (value === null || value === undefined) {
    return '(空)';
  }
  
  if (value instanceof Date) {
    return moment(value).format('YYYY-MM-DD HH:mm:ss');
  }
  
  let str;
  if (typeof value === 'object') {
    try {
      str = JSON.stringify(value);
    } catch (e) {
      str = String(value);
    }
  } else {
    str = String(value);
  }
  
  if (str.length > maxLength) {
    return str.substring(0, maxLength) + '...';
  }
  
  return str;
}

export default {
  createVersion,
  saveVersion,
  getVersions,
  getVersion,
  deleteVersion,
  clearVersions,
  diffVersions,
  deepCompare,
  formatValue,
  MAX_VERSIONS
};
