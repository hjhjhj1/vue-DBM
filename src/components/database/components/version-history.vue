<template>
  <Modal
    v-model="visible"
    :title="showDiff ? '版本对比' : '版本历史'"
    :width="showDiff ? 1200 : 700"
    :mask-closable="false"
    @on-visible-change="onVisibleChange"
  >
    <div v-if="!showDiff" class="version-history-container">
      <div class="version-header">
        <div class="header-left">
          <span class="table-name">{{ tableName }}</span>
          <span class="version-count">共 {{ versions.length }} 个版本</span>
        </div>
        <div class="header-right">
          <Button type="text" @click="refreshVersions">
            <Icon type="ios-refresh" /> 刷新
          </Button>
        </div>
      </div>

      <div v-if="versions.length === 0" class="empty-versions">
        <Icon type="ios-information-circle-outline" size="48" />
        <p>暂无历史版本</p>
        <p class="tip">保存数据后会自动创建版本</p>
      </div>

      <div v-else class="version-list">
        <div
          v-for="(version, index) in versions"
          :key="version.versionId"
          :class="['version-item', { selected: selectedVersions.includes(version.versionId) }]"
          @click="toggleSelectVersion(version)"
        >
          <div class="version-checkbox">
            <Checkbox :value="selectedVersions.includes(version.versionId)" @click.stop />
          </div>
          <div class="version-info">
            <div class="version-title">
              <span class="version-number">版本 {{ version.versionNumber }}</span>
              <Tag v-if="index === 0" color="blue">当前</Tag>
              <span class="version-time">{{ version.savedAt }}</span>
            </div>
            <div class="version-detail">
              <span class="operator">操作人: {{ version.savedBy }}</span>
              <span class="stats">{{ version.stats.rowsCount }} 行 / {{ version.stats.colsCount }} 列</span>
              <span class="description">{{ version.description }}</span>
            </div>
          </div>
          <div class="version-actions">
            <Tooltip content="恢复到此版本">
              <Button type="text" size="small" @click.stop="restoreVersion(version)">
                <Icon type="ios-undo" /> 恢复
              </Button>
            </Tooltip>
            <Tooltip content="对比差异">
              <Button type="text" size="small" @click.stop="quickCompare(version, index)">
                <Icon type="ios-eye" /> 对比
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>

      <div class="version-footer-actions" v-if="selectedVersions.length >= 2">
        <Button type="primary" @click="startCompare">
          <Icon type="ios-eye" /> 对比选中的版本
        </Button>
        <Button type="text" @click="clearSelection">清除选择</Button>
      </div>
    </div>

    <div v-else class="version-diff-container">
      <div class="diff-header">
        <div class="diff-version-info">
          <div class="version-left">
            <span class="label">旧版本:</span>
            <span class="version-number">{{ diffVersion1 ? '版本 ' + diffVersion1.versionNumber : '-' }}</span>
            <span class="time">{{ diffVersion1 ? diffVersion1.savedAt : '' }}</span>
          </div>
          <div class="diff-arrow">
            <Icon type="ios-arrow-forward" size="20" />
          </div>
          <div class="version-right">
            <span class="label">新版本:</span>
            <span class="version-number">{{ diffVersion2 ? '版本 ' + diffVersion2.versionNumber : '-' }}</span>
            <span class="time">{{ diffVersion2 ? diffVersion2.savedAt : '' }}</span>
          </div>
        </div>
        <Button type="text" @click="backToList">
          <Icon type="ios-arrow-back" /> 返回列表
        </Button>
      </div>

      <div v-if="diffResult" class="diff-summary">
        <Row :gutter="16">
          <Col :span="6">
            <div class="stat-item">
              <span class="stat-label">总变更</span>
              <span class="stat-value">{{ diffResult.summary.totalChanges }}</span>
            </div>
          </Col>
          <Col :span="6">
            <div class="stat-item added">
              <span class="stat-label">新增</span>
              <span class="stat-value">{{ diffResult.rows.added.length + diffResult.cols.added.length }}</span>
            </div>
          </Col>
          <Col :span="6">
            <div class="stat-item modified">
              <span class="stat-label">修改</span>
              <span class="stat-value">{{ diffResult.rows.modified.length + diffResult.cols.modified.length }}</span>
            </div>
          </Col>
          <Col :span="6">
            <div class="stat-item removed">
              <span class="stat-label">删除</span>
              <span class="stat-value">{{ diffResult.rows.removed.length + diffResult.cols.removed.length }}</span>
            </div>
          </Col>
        </Row>
      </div>

      <div class="diff-tabs">
        <Tabs v-model="activeTab">
          <TabPane label="数据行变更" name="rows">
            <div class="diff-rows-content">
              <div v-if="diffResult && diffResult.rows.added.length === 0 && diffResult.rows.modified.length === 0 && diffResult.rows.removed.length === 0" class="no-changes">
                <Icon type="ios-checkmark-circle" size="32" />
                <p>数据行无变更</p>
              </div>
              
              <div v-for="item in allRowDiffs" :key="item.id" :class="['diff-row-item', item.type]">
                <div class="diff-row-header">
                  <span class="type-tag" :class="item.type">
                    <Icon :type="getTypeIcon(item.type)" />
                    {{ getTypeLabel(item.type) }}
                  </span>
                  <span class="row-index">
                    行: {{ item.newIndex >= 0 ? item.newIndex + 1 : item.oldIndex + 1 }}
                  </span>
                </div>
                
                <div v-if="item.type === 'added'" class="diff-row-content">
                  <div class="side-by-side">
                    <div class="side empty">
                      <div class="side-title">旧版本</div>
                      <div class="empty-content">(无数据)</div>
                    </div>
                    <div class="side added">
                      <div class="side-title">新版本</div>
                      <div class="row-data">
                        <div v-for="(val, key) in item.newValue" :key="key" class="data-field">
                          <span class="field-name">{{ key }}:</span>
                          <span class="field-value">{{ formatDiffValue(val) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-else-if="item.type === 'removed'" class="diff-row-content">
                  <div class="side-by-side">
                    <div class="side removed">
                      <div class="side-title">旧版本</div>
                      <div class="row-data">
                        <div v-for="(val, key) in item.oldValue" :key="key" class="data-field">
                          <span class="field-name">{{ key }}:</span>
                          <span class="field-value">{{ formatDiffValue(val) }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="side empty">
                      <div class="side-title">新版本</div>
                      <div class="empty-content">(已删除)</div>
                    </div>
                  </div>
                </div>

                <div v-else-if="item.type === 'modified'" class="diff-row-content">
                  <div class="side-by-side">
                    <div class="side old">
                      <div class="side-title">旧版本</div>
                      <div class="row-data">
                        <div v-for="change in item.changes" :key="change.field" class="data-field changed">
                          <span class="field-name">{{ change.field }}:</span>
                          <span class="field-value old">{{ formatDiffValue(change.oldValue) }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="side new">
                      <div class="side-title">新版本</div>
                      <div class="row-data">
                        <div v-for="change in item.changes" :key="change.field" class="data-field changed">
                          <span class="field-name">{{ change.field }}:</span>
                          <span class="field-value new">{{ formatDiffValue(change.newValue) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabPane>

          <TabPane label="字段定义变更" name="cols">
            <div class="diff-cols-content">
              <div v-if="diffResult && diffResult.cols.added.length === 0 && diffResult.cols.modified.length === 0 && diffResult.cols.removed.length === 0" class="no-changes">
                <Icon type="ios-checkmark-circle" size="32" />
                <p>字段定义无变更</p>
              </div>
              
              <div v-for="item in allColDiffs" :key="item.key" :class="['diff-col-item', item.type]">
                <div class="diff-col-header">
                  <span class="type-tag" :class="item.type">
                    <Icon :type="getTypeIcon(item.type)" />
                    {{ getTypeLabel(item.type) }}
                  </span>
                  <span class="col-name">字段: {{ item.key }}</span>
                </div>
                
                <div v-if="item.type === 'added'" class="diff-col-content">
                  <div class="side-by-side">
                    <div class="side empty">
                      <div class="side-title">旧版本</div>
                      <div class="empty-content">(无此字段)</div>
                    </div>
                    <div class="side added">
                      <div class="side-title">新版本</div>
                      <div class="col-data">
                        <div v-for="(val, key) in item.newValue" :key="key" class="data-field">
                          <span class="field-name">{{ key }}:</span>
                          <span class="field-value">{{ formatDiffValue(val) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-else-if="item.type === 'removed'" class="diff-col-content">
                  <div class="side-by-side">
                    <div class="side removed">
                      <div class="side-title">旧版本</div>
                      <div class="col-data">
                        <div v-for="(val, key) in item.oldValue" :key="key" class="data-field">
                          <span class="field-name">{{ key }}:</span>
                          <span class="field-value">{{ formatDiffValue(val) }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="side empty">
                      <div class="side-title">新版本</div>
                      <div class="empty-content">(已删除)</div>
                    </div>
                  </div>
                </div>

                <div v-else-if="item.type === 'modified'" class="diff-col-content">
                  <div class="side-by-side">
                    <div class="side old">
                      <div class="side-title">旧版本</div>
                      <div class="col-data">
                        <div v-for="change in item.changes" :key="change.field" class="data-field changed">
                          <span class="field-name">{{ change.field }}:</span>
                          <span class="field-value old">{{ formatDiffValue(change.oldValue) }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="side new">
                      <div class="side-title">新版本</div>
                      <div class="col-data">
                        <div v-for="change in item.changes" :key="change.field" class="data-field changed">
                          <span class="field-name">{{ change.field }}:</span>
                          <span class="field-value new">{{ formatDiffValue(change.newValue) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabPane>
        </Tabs>
      </div>
    </div>

    <div slot="footer" v-if="showDiff">
      <Button @click="backToList">返回列表</Button>
    </div>
  </Modal>
</template>

<script>
import { getVersions, diffVersions, formatValue, getVersion } from '@/utils/versionHistory';

export default {
  name: 'VersionHistory',
  props: {
    value: {
      type: Boolean,
      default: false
    },
    tableName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      versions: [],
      selectedVersions: [],
      showDiff: false,
      activeTab: 'rows',
      diffVersion1: null,
      diffVersion2: null,
      diffResult: null
    };
  },
  computed: {
    visible: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit('input', val);
      }
    },
    allRowDiffs() {
      if (!this.diffResult) return [];
      return [
        ...this.diffResult.rows.added.map(r => ({ ...r, type: 'added' })),
        ...this.diffResult.rows.modified.map(r => ({ ...r, type: 'modified' })),
        ...this.diffResult.rows.removed.map(r => ({ ...r, type: 'removed' }))
      ];
    },
    allColDiffs() {
      if (!this.diffResult) return [];
      return [
        ...this.diffResult.cols.added.map(c => ({ ...c, type: 'added' })),
        ...this.diffResult.cols.modified.map(c => ({ ...c, type: 'modified' })),
        ...this.diffResult.cols.removed.map(c => ({ ...c, type: 'removed' }))
      ];
    }
  },
  methods: {
    onVisibleChange(visible) {
      if (visible) {
        this.loadVersions();
      }
    },
    loadVersions() {
      this.versions = getVersions(this.tableName);
    },
    refreshVersions() {
      this.loadVersions();
      this.$Message.success('已刷新');
    },
    toggleSelectVersion(version) {
      const index = this.selectedVersions.indexOf(version.versionId);
      if (index > -1) {
        this.selectedVersions.splice(index, 1);
      } else {
        if (this.selectedVersions.length >= 2) {
          this.$Message.warning('最多只能选择两个版本进行对比');
          return;
        }
        this.selectedVersions.push(version.versionId);
      }
    },
    clearSelection() {
      this.selectedVersions = [];
    },
    startCompare() {
      if (this.selectedVersions.length !== 2) {
        this.$Message.warning('请选择两个版本进行对比');
        return;
      }
      
      const v1 = getVersion(this.tableName, this.selectedVersions[0]);
      const v2 = getVersion(this.tableName, this.selectedVersions[1]);
      
      if (v1 && v2) {
        if (v1.savedAtTimestamp > v2.savedAtTimestamp) {
          this.diffVersion1 = v2;
          this.diffVersion2 = v1;
        } else {
          this.diffVersion1 = v1;
          this.diffVersion2 = v2;
        }
        this.diffResult = diffVersions(this.diffVersion1, this.diffVersion2);
        this.showDiff = true;
      }
    },
    quickCompare(version, index) {
      if (index < this.versions.length - 1) {
        const nextVersion = this.versions[index + 1];
        this.diffVersion1 = nextVersion;
        this.diffVersion2 = version;
        this.diffResult = diffVersions(nextVersion, version);
        this.showDiff = true;
      } else if (this.versions.length > 1) {
        const prevVersion = this.versions[index - 1];
        this.diffVersion1 = version;
        this.diffVersion2 = prevVersion;
        this.diffResult = diffVersions(version, prevVersion);
        this.showDiff = true;
      } else {
        this.$Message.info('需要至少两个版本才能对比');
      }
    },
    backToList() {
      this.showDiff = false;
      this.diffVersion1 = null;
      this.diffVersion2 = null;
      this.diffResult = null;
      this.selectedVersions = [];
    },
    restoreVersion(version) {
      this.$Modal.confirm({
        title: '确认恢复',
        content: `确定要恢复到"版本 ${version.versionNumber}"吗？\n当前数据将自动保存为新版本。`,
        onOk: () => {
          this.$emit('on-restore', version);
        }
      });
    },
    getTypeIcon(type) {
      switch (type) {
        case 'added': return 'ios-add-circle';
        case 'modified': return 'ios-create';
        case 'removed': return 'ios-remove-circle';
        default: return 'ios-information';
      }
    },
    getTypeLabel(type) {
      switch (type) {
        case 'added': return '新增';
        case 'modified': return '修改';
        case 'removed': return '删除';
        default: return '未知';
      }
    },
    formatDiffValue(value) {
      return formatValue(value, 80);
    }
  }
};
</script>

<style lang="less" scoped>
.version-history-container {
  max-height: 500px;
  overflow-y: auto;
}

.version-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e8eaed;
  
  .header-left {
    .table-name {
      font-size: 16px;
      font-weight: bold;
      color: #1a1a1a;
    }
    .version-count {
      margin-left: 12px;
      font-size: 13px;
      color: #8c8c8c;
    }
  }
}

.empty-versions {
  text-align: center;
  padding: 60px 20px;
  color: #8c8c8c;
  
  .tip {
    font-size: 12px;
    margin-top: 8px;
  }
}

.version-list {
  .version-item {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    border: 1px solid #e8eaed;
    border-radius: 6px;
    margin-bottom: 8px;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      border-color: #2d8cf0;
      background-color: #f8faff;
    }
    
    &.selected {
      border-color: #2d8cf0;
      background-color: #e6f7ff;
    }
    
    .version-checkbox {
      margin-right: 12px;
    }
    
    .version-info {
      flex: 1;
      
      .version-title {
        display: flex;
        align-items: center;
        margin-bottom: 4px;
        
        .version-number {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
        }
        
        .version-time {
          margin-left: 12px;
          font-size: 12px;
          color: #8c8c8c;
        }
      }
      
      .version-detail {
        font-size: 12px;
        color: #666;
        
        span {
          margin-right: 16px;
        }
      }
    }
    
    .version-actions {
      display: flex;
      gap: 8px;
    }
  }
}

.version-footer-actions {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #e8eaed;
  display: flex;
  gap: 12px;
}

.version-diff-container {
  max-height: 500px;
  overflow-y: auto;
}

.diff-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  
  .diff-version-info {
    display: flex;
    align-items: center;
    gap: 16px;
    
    .version-left, .version-right {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 4px;
      
      .label {
        font-size: 12px;
        color: #8c8c8c;
      }
      
      .version-number {
        font-weight: 600;
        color: #1a1a1a;
      }
      
      .time {
        font-size: 12px;
        color: #8c8c8c;
      }
    }
    
    .version-left {
      background-color: #fff2e8;
    }
    
    .version-right {
      background-color: #f6ffed;
    }
    
    .diff-arrow {
      color: #8c8c8c;
    }
  }
}

.diff-summary {
  margin-bottom: 16px;
  
  .stat-item {
    text-align: center;
    padding: 12px;
    background: #fafafa;
    border-radius: 6px;
    
    .stat-label {
      display: block;
      font-size: 12px;
      color: #8c8c8c;
    }
    
    .stat-value {
      display: block;
      font-size: 24px;
      font-weight: bold;
      color: #1a1a1a;
    }
    
    &.added .stat-value { color: #52c41a; }
    &.modified .stat-value { color: #1890ff; }
    &.removed .stat-value { color: #f5222d; }
  }
}

.diff-tabs {
  .diff-rows-content, .diff-cols-content {
    max-height: 350px;
    overflow-y: auto;
  }
  
  .no-changes {
    text-align: center;
    padding: 40px;
    color: #52c41a;
  }
}

.diff-row-item, .diff-col-item {
  margin-bottom: 12px;
  border: 1px solid #e8eaed;
  border-radius: 6px;
  overflow: hidden;
  
  &.added {
    border-color: #b7eb8f;
  }
  
  &.modified {
    border-color: #91d5ff;
  }
  
  &.removed {
    border-color: #ffa39e;
  }
  
  .diff-row-header, .diff-col-header {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    background: #fafafa;
    border-bottom: 1px solid #e8eaed;
    
    .type-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
      
      &.added {
        background: #f6ffed;
        color: #52c41a;
      }
      
      &.modified {
        background: #e6f7ff;
        color: #1890ff;
      }
      
      &.removed {
        background: #fff1f0;
        color: #f5222d;
      }
    }
    
    .row-index, .col-name {
      margin-left: 12px;
      font-size: 13px;
      color: #666;
    }
  }
  
  .diff-row-content, .diff-col-content {
    padding: 12px;
  }
}

.side-by-side {
  display: flex;
  gap: 16px;
  
  .side {
    flex: 1;
    border: 1px solid #e8eaed;
    border-radius: 4px;
    overflow: hidden;
    
    .side-title {
      padding: 6px 12px;
      background: #fafafa;
      border-bottom: 1px solid #e8eaed;
      font-size: 12px;
      font-weight: 500;
      color: #666;
    }
    
    .row-data, .col-data {
      padding: 8px 12px;
      
      .data-field {
        margin-bottom: 4px;
        font-size: 13px;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .field-name {
          color: #8c8c8c;
          margin-right: 6px;
        }
        
        .field-value {
          color: #1a1a1a;
          
          &.old {
            color: #f5222d;
            text-decoration: line-through;
          }
          
          &.new {
            color: #52c41a;
          }
        }
        
        &.changed {
          background: #fffbe6;
          padding: 2px 6px;
          border-radius: 2px;
        }
      }
    }
    
    &.empty {
      background: #fafafa;
      
      .empty-content {
        padding: 20px;
        text-align: center;
        color: #bfbfbf;
        font-style: italic;
      }
    }
    
    &.added { background: #f6ffed; }
    &.removed { background: #fff1f0; }
    &.old { background: #fff2e8; }
    &.new { background: #e6fffb; }
  }
}
</style>
