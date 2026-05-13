<template>
  <div class="container">

    <!-- 完成 -->
    <div class="header">
      <div class="header-left">工程师工作台</div>

      <div class="header-right">
        <span class="header-right-dialog" @click="openShortcutKeyDialog">
          快捷键帮助
        </span>
        
        <span class="header-right-exit" @click="logOut">登出</span>
      </div>
    </div>

    <div class="main">

      <!-- 完成 -->
      <div class="basic-configuration-card">
        <el-card>
          <div slot="header">
            <span class="card-title">基础配置</span>
          </div>

          <div>
            <el-checkbox-group v-model="featureList">
              <el-checkbox label="扫码" border></el-checkbox>
              <el-checkbox label="打印" border></el-checkbox>
            </el-checkbox-group>
          </div>

          <div v-if="featureList.includes('扫码')">
            <el-divider></el-divider>

            <!-- 添加条形码后，条形码数组长度大于0，显示表头 -->
            <div class="barcode-data-header" v-if="barcodeList.length > 0">
              <span class="data-item-first"></span>
              <span class="data-item">是否比对</span>
              <span class="data-item-input">条形码内容</span>
              <span class="data-item">操作</span>
            </div>

            <div class="barcode-data-main" v-for="(item, index) in barcodeList" :key="index">
              <span class="data-item-first">{{ index + 1 }}</span>

              <el-select class="data-item" v-model="item.barcodeMatch" @change="handleBarcodeMatchChange(item)">
                <el-option label="是" value="true"></el-option>
                <el-option label="否" value="false"></el-option>
              </el-select>

              <el-input class="data-item-input" v-model.trim="item.barcodeContent" 
                :disabled="item.barcodeMatch === 'false'" @input="handleBarcodeContentInput(item)">
              </el-input>

              <el-button class="data-item" id="delete-barcode-data-button" 
                type="danger" plain @click="deleteBarcodeData(index)">
                删除
              </el-button>
            </div>

            <el-button id="add-barcode-data-button" type="primary" plain @click="addBarcodeData">
              添加条形码数据
            </el-button>
          </div>
        </el-card>
      </div>

      <!-- 完成 -->
      <div class="workflow-configuration-card">
        <el-card>
          <div slot="header">
            <span class="card-title">流程配置</span>
          </div>

          <div>
            <!-- 添加通道测试项后，流程配置数组长度大于0，显示表头 -->
            <div class="test-step-header" v-if="processList.length > 0">
              <span class="step-item-first"></span>
              <span class="step-item-cascader">测试通道</span>
              <span class="step-item">数据个数</span>
              <span class="step-item">偏移量</span>
              <span class="step-item">是否对比</span>
              <span class="step-item">标准值下限</span>
              <span class="step-item">标准值上限</span>
              <span class="step-item">步间延时ms</span>
              <span class="step-item">操作</span>
            </div>

            <!-- 添加通道测试项步骤，v-for循环 -->
            <div class="test-step-main" v-for="(item, index) in processList" :key="index">
              <div class="test-step-main-line-one">
                <!-- 序号 -->
                <span class="step-item-first">{{ index + 1 }}</span>

                <!-- 级联选择器 -->
                <el-cascader class="step-item-cascader" 
                  v-model="item.testingChannel" :options="channelOptions" :props="props" @change="handleChannelChange(item)">
                </el-cascader>

                <!-- @input在输入时触发事件 主要为校验函数 -->
                <el-input class="step-item" v-model.trim="item.dataNumber" :disabled = "item.testingChannel[0] !== 'ardOptions'"
                  @input="handleProcessInput(item, 'dataNumber')"></el-input>
                <el-input class="step-item" v-model.trim="item.dataOffset" :disabled = "item.testingChannel[0] !== 'ardOptions'"
                  @input="handleProcessInput(item, 'dataOffset')"></el-input>
                <el-select class="step-item" v-model="item.dataMatch" @change="handleDataMatchChange(item)" :disabled = "item.testingChannel[0] !== 'ardOptions'">
                  <el-option label="是" value="true"></el-option>
                  <el-option label="否" value="false"></el-option>
                </el-select>
                <el-input class="step-item" v-model.trim="item.lowerLimit" :disabled = "item.dataMatch === 'false'"
                  @input="handleProcessInput(item, 'lowerLimit')"></el-input>
                <el-input class="step-item" v-model.trim="item.upperLimit" :disabled = "item.dataMatch === 'false'"
                  @input="handleProcessInput(item, 'upperLimit')"></el-input>
                <el-input class="step-item" v-model.trim="item.stepDelay"
                  @input="handleProcessInput(item, 'stepDelay')"></el-input>

                <el-button class="step-item" id="delete-test-step-button" 
                  type="danger" plain @click="deleteTestStep(index)">
                  删除
                </el-button>
              </div>

              <div class="test-step-main-line-two">
                <el-input class="step-item-cascader" v-model.trim="item.stepDescription" placeholder="请输入步骤说明"></el-input>
                <el-button class="step-item" id="open-process-branch-button" type="primary" plain @click="openHistoryForm(index)" v-if="index > 0">历史步骤</el-button>
                
                <el-dialog title="历史配置" 
                :visible.sync="dialogFormVisible"
                :show-close="false" 
                :close-on-click-modal="false" 
                :close-on-press-escape="false"
                width="90%">
                  <div class="test-step-header">
                    <span class="step-item-first"></span>
                    <span class="step-item-cascader">测试通道</span>
                    <span class="step-item">数据个数</span>
                    <span class="step-item">偏移量</span>
                    <span class="step-item">是否对比</span>
                    <span class="step-item">标准值下限</span>
                    <span class="step-item">标准值上限</span>
                    <span class="step-item">选择项</span>
                  </div>                  
                  <div class="history-test-step-main" v-for="(child, childIndex) in newProcessList" :key="childIndex">
                    <div style="display: flex">
                      <span class="step-item-first">{{ childIndex + 1 }}</span>
                      <el-cascader class="step-item-cascader" 
                        v-model="child.testingChannel" :options="channelOptions" :props="props" @change="handleChannelChange(child)">
                      </el-cascader>
                      <!-- @input在输入时触发事件 主要为校验函数 -->
                      <el-input class="step-item" v-model.trim="child.dataNumber" :disabled = "child.testingChannel[0] !== 'ardOptions'"
                        @input="handleProcessInput(child, 'dataNumber')"></el-input>
                      <el-input class="step-item" v-model.trim="child.dataOffset" :disabled = "child.testingChannel[0] !== 'ardOptions'"
                        @input="handleProcessInput(child, 'dataOffset')"></el-input>
                      <el-select class="step-item" v-model="child.dataMatch" @change="handleDataMatchChange(child)" :disabled = "child.testingChannel[0] !== 'ardOptions'">
                        <el-option label="是" value="true"></el-option>
                        <el-option label="否" value="false"></el-option>
                      </el-select>
                      <el-input class="step-item" v-model.trim="child.lowerLimit" :disabled = "child.dataMatch === 'false'"
                        @input="handleProcessInput(child, 'lowerLimit')"></el-input>
                      <el-input class="step-item" v-model.trim="child.upperLimit" :disabled = "child.dataMatch === 'false'"
                        @input="handleProcessInput(child, 'upperLimit')"></el-input>
                      <el-checkbox style="padding-top: 10px;" v-model="child.dataChecked"></el-checkbox>                  
                    </div>
                    <div style="width: 150px; margin-left: 40px; margin-top: 10px;"><el-input v-model.trim="child.stepDescription" placeholder="请输入步骤说明"></el-input> </div>
                    
                  </div>
                  <div slot="footer" class="dialog-footer">
                    <el-button type="primary" @click="confirmHistoryProcess(processflag)">确 定</el-button>
                  </div>
                </el-dialog>                
              </div>
            </div>

            <el-button id="add-test-step-button" type="primary" plain @click="addTestStep">
              添加通道测试项
            </el-button>
          </div>
        </el-card>
      </div>

      <!-- 完成 -->
      <div class="test-scenario-container">
        <div class="scenario-label">名称</div>

        <!-- clearable是否可清空 -->
        <div class="scenario-input">
          <el-input v-model.trim="testScheme" clearable></el-input>
        </div>

        <div>
          <el-button id="generate-test-scheme-button" 
            type="success" plain :disabled="buttonDisabled" @click="generateTestScheme">
            生成测试方案
          </el-button>
        </div>
      </div>

    </div>

    <el-dialog 
      :visible.sync="dialogVisible"
      title="提示"
      width="35%"
      top="30vh"
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false">
      <span class="dialog-span" v-html="dialogBody"></span>

      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
      </span>
    </el-dialog>

    <ShortcutKeyDialog 
      :dialogVisible="shortcutKeyDialogVisible" 
      @toggleShortcutKeyDialog="shortcutKeyDialogVisible = $event">
    </ShortcutKeyDialog>

    <!-- <BranchDialog :DialogFlag.sync="DialogFlag" :lackincidentid="lackincidentid" :processList="processList" :newProcessList="newProcessList"/> -->


  </div>
</template>

<script>
import { showMessage } from '@/utils'
import { channelOptions } from '@/options/channelOptions'
import { ardOptions } from '@/options/ardOptions'
import { debounce } from 'lodash'
import { ipcRenderer } from 'electron'
import ShortcutKeyDialog from '@/components/ShortcutKeyDialog.vue'

export default {
  components: { ShortcutKeyDialog },

  data() {
    return {
      processflag: 0,
      featureList: [],         //扫码打印选中状态数组
      barcodeList: [],         //条形码数据数组
      processList: [],         //流程配置数组
      newProcessList: [],      //历史数据遍历数组
      channelOptions: channelOptions,      //测试通道数据来源
      props: {                             //配置选项
        value: 'value',
        label: 'label',
        children: 'children'
      },
      ardOptions: ardOptions,
      defaultBarcodeContent: '仅获取',
      defaultStandardValue: '仅接收',
      testScheme: '',                  //测试方案名称
      dialogVisible: false,
      dialogFormVisible: false,
      dialogBody: '',
      barcodeContentPattern: /^[A-Za-z0-9]+$/,
      numberPattern: /^[0-9]+(?:\.[0-9]+)?$/,
      shortcutKeyDialogVisible: false,
      DialogFlag: false,
      lackincidentid: null
    }
  },

  methods: {
    logOut() {
      this.$router.replace({ path: '/login' })
    },

    addBarcodeData() {
      document.getElementById("add-barcode-data-button").blur()
      const defaultBarcode = { barcodeContent: '', barcodeMatch: 'true' }
      if (this.barcodeList.length === 0 || !this.hasEmptyPropertyInList(this.barcodeList)) {
        this.barcodeList.push({ ...defaultBarcode })
      } else {
        showMessage('请确保已添加条形码数据不存在空白后继续', 'warning')
      }
    },

    //条形码数据为不对比时，内容为仅获取
    handleBarcodeMatchChange(item) {
      if (item.barcodeMatch === 'false') {
        item.barcodeContent = this.defaultBarcodeContent
      } else {
        item.barcodeContent = ''
      }
    },

    handleChannelChange(item) {
      item.dataMatch = 'true'
      item.dataNumber = 0
      item.dataOffset = 0
      item.upperLimit = ''
      item.lowerLimit = ''
      item.stepDelay = 0
      item.stepDescription = ''
      
    },

    deleteBarcodeData(index) {
      this.deleteItem(this.barcodeList, index, 'delete-barcode-data-button')
    },

    // 添加通道测试步骤，如果processList数组长度为0或者processList中不存在空属性，则向processList数组中添加一个defaultStep对象，并滚动到页面底部。
    addTestStep() {
      document.getElementById("add-test-step-button").blur()
      const defaultStep = { 
        testingChannel: [], stepDescription: '', lowerLimit: '', upperLimit: '', stepDelay: '0', dataMatch: 'true', dataNumber: '', dataOffset: ''
      }
      if (this.processList.length === 0 || !this.hasEmptyPropertyInList(this.processList)) {
        this.processList.push({ ...defaultStep })
        this.scrollToBottom.call(this, '.main')
      } else {
        showMessage('请确保已添加通道测试项和标准值对比数据不存在空白后继续', 'warning')       //封装提示消息函数
      }
    },

    openHistoryForm(index) {
      const form = this.processList[index]
      if (!this.historyFormOpenCheck(form)) {
        this.processflag = index
        if (this.processList[index].children === null || this.processList[index].children === undefined || this.processList[index].children.length === 0) {
          const newArray = this.processList.map(({ children, ...rest }) => rest)
          this.newProcessList = JSON.parse(JSON.stringify(newArray.slice(0, index)))
        }else {
          this.newProcessList = JSON.parse(JSON.stringify(this.processList[index].children))
        }
        this.dialogFormVisible = true
      } else {
        showMessage('请先完成当前步骤', 'warning')
      }
    },

    //历史配置保存函数
    confirmHistoryProcess(processflag) {
      const empty = this.hasEmptyPropertyInList(this.newProcessList)
      if (empty) {
        showMessage('表单不应留有空白', 'warning')
      } else {
        this.processList[processflag].children = this.newProcessList
        this.newProcessList = []
        showMessage('您已保存历史配置', 'success')
        this.dialogFormVisible = false
      }

    },

    //删除步骤函数
    deleteTestStep(index) {
      this.deleteItem(this.processList, index, 'delete-test-step-button')
    },

    //打开历史步骤时的检查函数
    historyFormOpenCheck(formData) {
      return Object.values(formData).some(value => {
        if (Array.isArray(value)) {
          return value.some(item => item.children && item.children.length === 0);
        }
        return value === '' || value === null || value === undefined;
      });
    },

    //ard是否比对函数，当为否时，仅接受并且禁用输入框
    handleDataMatchChange(item) {
      if (item.dataMatch === 'false') {
        item.lowerLimit = this.defaultStandardValue
        item.upperLimit = this.defaultStandardValue
      } else {
        item.lowerLimit = ''
        item.upperLimit = ''
      }
    },

    // 生成测试方案
    generateTestScheme() {
      document.getElementById('generate-test-scheme-button').blur()
      const validationErrors = this.validateData()
      if (validationErrors.length > 0) {
        this.dialogBody = validationErrors.join('<br>')
        this.dialogVisible = true
      } else {
        ipcRenderer.send('generate-test-scheme-request', {
          featureList: this.featureList,
          barcodeList: this.barcodeList,
          processList: this.processList,
          testScheme: this.testScheme
        })
      }
    },

    validateData() {
      const errors = []

      if (this.processList.length === 0) {
        errors.push('请至少添加一个通道测试项')
      }

      if (this.featureList.includes('扫码') && this.barcodeList.length === 0) {
        errors.push('选中扫码选项时请至少添加一个条形码数据')
      }

      if (
        this.hasEmptyPropertyInList(this.barcodeList) ||
        this.hasEmptyPropertyInList(this.processList)
      ) {
        errors.push('已添加项不能存在空白')
      }

      const regex = /^[^<>:"/\\|?*\u4e00-\u9fa5]+$/
      if (!regex.test(this.testScheme)) {
        errors.push('测试方案名称不能包含特殊字符或中文字符')
      }

      return errors
    },

    // 以下是一些封装函数
    scrollToBottom(selector) {
      this.$nextTick(() => {
        const container = document.querySelector(selector)
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      })
    },

    deleteItem(list, index, buttonId) {
      const activeElement = document.activeElement
      const deleteButtonId = buttonId
      if (activeElement.tagName === 'BUTTON' && activeElement.getAttribute('id') === deleteButtonId) {
        activeElement.blur()
      }
      list.splice(index, 1)
    },

    hasEmptyPropertyInList(list) {
      return list.some(item => {
        return (
          Object.entries(item).some(([key,value]) => {
            if (key === 'children'){
              return false
            }
            if (Array.isArray(value)) {
              return value.length === 0
            }
            return value === ''
          })
        )
      })
    },

    resetData() {
      this.featureList = []
      this.barcodeList = []
      this.processList = []
      this.testScheme = ''
    },

    // 以下是一些数据校验函数
    handleBarcodeContentInput: debounce(function(item) {
      const fieldValue = item.barcodeContent
      if (fieldValue === '') {
        return
      }
      if (!this.barcodeContentPattern.test(fieldValue)) {
        showMessage('条形码内容应该只包含大小写字母和数字', 'warning')
        item.barcodeContent = ''
      }
    }, 300),

    handleProcessInput: debounce(function(item, field) {
      const fieldValue = item[field]
      if (fieldValue === '') {
        return
      }

      if (field === 'upperLimit') {
        const lowLimitValue = parseFloat(item['lowerLimit'])
        const upperLimitValue = parseFloat(fieldValue)

        if (upperLimitValue < lowLimitValue) {
          showMessage('标准值上限应该比下限大', 'warning')
          item[field] = ''
        } else if (!this.numberPattern.test(fieldValue)) {
          showMessage('标准值上限应该为非负数字', 'warning')
          item[field] = ''
        }
      }else {
        if (!this.numberPattern.test(fieldValue)) {
          showMessage('数值应该为非负数字', 'warning')
          if (field === 'stepDelay') {
            item[field] = '0'
          } else {
            item[field] = ''
          }
        }
      }

    }, 500),

    openShortcutKeyDialog() {
      this.shortcutKeyDialogVisible = true
    }
  },

  watch: {
    featureList: {
      deep: true,
      handler(oldValue, newValue) {
        if (oldValue.includes('扫码') && !newValue.includes('扫码')) {
          this.barcodeList = []
        }
      }
    }
  },

  // 当测试名称为空时，返回true，否则为false，动态控制按钮禁用状态
  computed: {
    buttonDisabled() {
      return this.testScheme === ''
    }
  },

  mounted() {
    ipcRenderer.on('generate-test-scheme-response', (event, data) => {
      switch (data.status) {
        case 'success':
          showMessage(data.message, 'success')
          this.resetData()
          break
        case 'error':
          this.dialogBody = data.message + '<br>' + data.error
          this.dialogVisible = true
          break
        case 'canceled':
          showMessage(data.message, 'warning')
          break
      }
    })
  },

  beforeDestroy() {
    ipcRenderer.removeAllListeners('generate-test-scheme-response')
  }
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.header {
  z-index: 2;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 4px 0 rgba(135, 134, 134, 0.671);
}

.header-left {
  font-size: 30px;
  font-weight: bold;
  font-family: monospace;
  margin-left: 25px;
}

.header-right {
  margin-right: 25px;
  font-size: 20px;
  font-family: monospace;
  display: flex;
  flex-direction: row;
}

.header-right-dialog {
  cursor: pointer;
}

.header-right-exit {
  margin-left: 25px;
  cursor: pointer;
}

.main {
  overflow-y: auto;
  flex: 1;
  padding: 35px 50px;
}

.basic-configuration-card,
.workflow-configuration-card {
  margin-bottom: 40px;
  
}

.card-title {
  font-size: 25px;
  font-weight: bolder;
  font-family: monospace;
}

.el-divider {
  margin: 10px 0px;
}

.barcode-data-header,
.test-step-header,
.ard-inside-header {
  display: flex;
  margin-bottom: 5px;
  font-size: 20px;
  font-family: monospace;
}

.barcode-data-main {
  display: flex;
  margin-bottom: 10px;
}

.ard-inside-main {
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
}

.ard-inside-main-children {
  display: flex;
  margin-bottom: 10px;
}

.ard-inside-main-line-one {
  display: flex;
  margin-bottom: 10px;
}

.data-item-first {
  width: 40px;
  font-size: 20px;
  font-family: monospace;
  display: flex;
  align-items: center;
}

.step-item-first {
  width: 40px;
  font-size: 20px;
  font-family: monospace;
  display: flex;
  align-items: center;
  /* border: 1px solid black; */
}

.data-item-input {
  width: 250px;
  margin-right: 20px;
}

.step-item-cascader {
  width: 150px;
  margin-right: 20px;
  font-size: 15px;
}

.data-item {
  width: 130px;
  margin-right: 20px;
}

.step-item {
  width: 100px;
  margin-right: 20px;
  font-size: 15px;
}

.test-step-main {
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
}

.history-test-step-main {
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
}

.test-step-main-line-one {
  display: flex;
  margin-bottom: 10px;
}

.test-step-main-line-two {
  margin-left: 40px;
  display: flex;
}

.ard-inside-main-line-two {
  width: 250px;
  margin-left: 33px;
  display: flex;
}

.test-scenario-container {
  display: flex;
}

.scenario-label {
  font-size: 20px;
  font-family: monospace;
  display: flex;
  align-items: center;
  margin-right: 20px;
  /* border-left: 3px solid grey;
  border-bottom: 3px solid grey; */
}

.scenario-input {
  width: 250px;
  margin-right: 40px;
}

.dialog-span {
  color: red;
  font-size: 20px;
  font-family: monospace;
}
</style>
