<!-- 线性图表 -->
<template>
  <div :id="id" class="chart" :style="{height:chartHeight,width:chartWidth}"></div>
</template>

<script>
import echarts from "echarts";
import { mapGetters } from "vuex";

export default {
  name: "line-chart",
  components: {},
  data() {
    return {
      id: this.generatorOnlyId(),
      chartHeight: "500px",
      chartWidth: "1000px",
      chart: null
    };
  },
  props: {
    chartType: {
      type: String,
      default() {
        // 图表类型 line/bar/pie
        return "line";
      }
    },
    titleText: {
      type: String,
      default() {
        // 主标题
        return "title";
      }
    },
    subText: {
      type: String,
      default() {
        // 次级标题
        return "sub-text";
      }
    },
    xText: {
      type: String,
      default() {
        // 横轴文本
        return "x-text";
      }
    },
    yText: {
      type: String,
      default() {
        // 纵轴文本
        return "y-text";
      }
    },
    chartData: {
      type: Array,
      default() {
        // 图表数据
        return [];
      }
    },
    width: {
      type: Number,
      default: 0
    },
    height: {
      type: Number,
      default: 0
    }
  },
  computed: {
    ...mapGetters(["theme"]),
    xAxisData() {
      return this.chartData.map(function(item) {
        return item[0];
      });
    },
    yAxisData() {
      return this.chartData.map(function(item) {
        return item[1];
      });
    },
    chartColors() {
      return this.theme === 'dark' 
        ? ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#00d4ff', '#ff6b9d', '#c468ff']
        : ['#3398DB', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#00d4ff', '#ff6b9d', '#c468ff'];
    },
    textColor() {
      return this.theme === 'dark' ? '#a3a6ad' : '#606266';
    },
    axisLineColor() {
      return this.theme === 'dark' ? '#303030' : '#ebeef5';
    },
    splitLineColor() {
      return this.theme === 'dark' ? '#303030' : '#ebeef5';
    },
    tooltipBgColor() {
      return this.theme === 'dark' ? '#2a2a2a' : 'rgba(255, 255, 255, 0.95)';
    },
    tooltipBorderColor() {
      return this.theme === 'dark' ? '#4c4d4f' : 'rgba(50, 50, 50, 0.3)';
    }
  },
  methods: {
    generatorOnlyId() {
      return (
        this.$moment().format("YYYYMMDDHHmmssSSS") +
        Math.floor(Math.random() * 10000)
      );
    },
    generatorWithAndHeight() {
      this.chartWidth = `${
        this.width ? this.width : document.body.offsetWidth * 0.8
      }px`;
      this.chartHeight = `${
        this.height ? this.height : document.body.offsetHeight * 0.6
      }px`;
    },
    getBaseOption() {
      return {
        color: this.chartColors,
        title: {
          text: this.titleText,
          subtext: this.subText,
          x: "center",
          textStyle: {
            color: this.textColor
          },
          subtextStyle: {
            color: this.textColor
          }
        },
        tooltip: {
          backgroundColor: this.tooltipBgColor,
          borderColor: this.tooltipBorderColor,
          textStyle: {
            color: this.textColor
          }
        },
        legend: {
          textStyle: {
            color: this.textColor
          }
        }
      };
    },
    getAxisOption() {
      return {
        xAxis: {
          type: "category",
          axisLine: {
            lineStyle: {
              color: this.axisLineColor
            }
          },
          axisLabel: {
            color: this.textColor
          },
          axisTick: {
            lineStyle: {
              color: this.axisLineColor
            }
          }
        },
        yAxis: {
          type: "value",
          axisLine: {
            lineStyle: {
              color: this.axisLineColor
            }
          },
          axisLabel: {
            color: this.textColor
          },
          splitLine: {
            lineStyle: {
              color: this.splitLineColor
            }
          }
        }
      };
    },
    drawChart() {
      if (this.chart) {
        this.chart.dispose();
      }
      
      let chart = echarts.init(document.getElementById(this.id));
      if (chart == undefined) {
        console.error(`echarts init dom id ${this.id} failed`);
        return;
      }
      
      this.chart = chart;
      
      switch (this.chartType) {
        case "line":
          chart.setOption(this.generatorLineOption());
          break;
        case "bar":
          chart.setOption(this.generatorBarOption());
          break;
        case "pie":
          chart.setOption(this.generatorPieOption());
          break;
        default:
          console.error(`chartType ${this.chartType} is invalid`);
          break;
      }
      
      let self = this;
      let work = null;
      window.addEventListener("resize", function() {
        self.generatorWithAndHeight();
        if (work == null) {
          work = setTimeout(function() {
            if (self.chart) {
              self.chart.resize();
            }
            work = null;
          }, 100);
        }
      });
    },
    generatorLineOption() {
      const baseOption = this.getBaseOption();
      const axisOption = this.getAxisOption();
      return {
        ...baseOption,
        ...axisOption,
        xAxis: {
          ...axisOption.xAxis,
          data: this.xAxisData
        },
        series: [
          {
            data: this.yAxisData,
            type: "line",
            itemStyle: {
              color: this.chartColors[0]
            },
            lineStyle: {
              color: this.chartColors[0]
            }
          }
        ]
      };
    },
    generatorBarOption() {
      const baseOption = this.getBaseOption();
      const axisOption = this.getAxisOption();
      return {
        ...baseOption,
        ...axisOption,
        color: this.chartColors,
        tooltip: {
          ...baseOption.tooltip,
          trigger: "axis",
          axisPointer: {
            type: "shadow"
          }
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: "3%",
          containLabel: true
        },
        xAxis: [
          {
            ...axisOption.xAxis,
            type: "category",
            data: this.xAxisData,
            axisTick: {
              alignWithLabel: true
            }
          }
        ],
        yAxis: [
          {
            ...axisOption.yAxis,
            type: "value"
          }
        ],
        series: [
          {
            name: this.yText,
            type: "bar",
            barWidth: "60%",
            data: this.yAxisData,
            itemStyle: {
              color: this.chartColors[0]
            }
          }
        ]
      };
    },
    generatorPieOption() {
      let pieData = [];
      for (let index in this.xAxisData) {
        pieData.push({
          value: this.yAxisData[index],
          name: this.xAxisData[index]
        });
      }
      const baseOption = this.getBaseOption();
      return {
        ...baseOption,
        tooltip: {
          ...baseOption.tooltip,
          trigger: "item",
          formatter: "{a} <br/>{b} : {c} ({d}%)"
        },
        legend: {
          ...baseOption.legend,
          orient: "vertical",
          left: "left",
          data: this.xAxisData
        },
        series: [
          {
            name: "访问来源",
            type: "pie",
            radius: "55%",
            center: ["50%", "60%"],
            data: pieData,
            itemStyle: {
              emphasis: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: "rgba(0, 0, 0, 0.5)"
              }
            }
          }
        ]
      };
    }
  },
  watch: {
    theme() {
      if (this.chart) {
        this.drawChart();
      }
    }
  },
  mounted() {
    this.drawChart();
  },
  created() {
    this.generatorWithAndHeight();
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
  }
};
</script>

<style scoped>
.chart {
  text-align: center;
  margin: 0 auto;
  background-color: var(--color-chart-bg);
}
</style>
