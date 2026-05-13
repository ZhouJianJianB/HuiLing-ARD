<template>
  <div class="container">

    <div class="header">
      <div class="header-left">测试员工作台</div>

      <div class="header-right">
        <!-- @click="openShortcutKeyDialog" -->
        <span class="header-right-dialog" @click="openShortcutKeyDialog">
          快捷键帮助
        </span>
        
        <span class="header-right-exit" @click="logOut">登出</span>
      </div>
    </div>

    <div class="main">

      <div class="test-scheme-selection-container">
        <div>
          <el-tag :type="testScheme ? 'success' : 'info'">
            {{ testScheme ? testScheme : '暂未选择' }}
          </el-tag>
        </div>

        <el-button id="select-test-scheme-button" 
          type="primary" plain @click="selectTestScheme" :disabled="selectTestSchemeButtonDisabled">
          选择测试方案
        </el-button>
      </div>

      <div class="serial-port-card" v-if="serialPortCard">
        <el-card>
          <div class="serial-port-card-inside">
            <div class="serial-port-select">
              <span>串口</span>

              <el-select
                v-model="selectedSerialPort"
                @visible-change="fetchSerialPortList"
                @change="saveSelectedSerialPort"
                :disabled="serialPortSelectDisabled">
                <el-option v-for="(item, index) in serialPortList" 
                  :key="index" :label="item.path" :value="item.path"></el-option>
              </el-select>
            </div>

            <div class="serial-port-switch">
              <span>通信测试</span>

              <el-switch
                v-model="serialPortSwitchValue"
                active-color="#13ce66"
                @change="handleSerialPortSwitchChange"
                :disabled="serialPortSwitchDisabled">
              </el-switch>
            </div>

            <!-- <div class="serial-port-annotation">
              <el-tooltip effect="dark" content="Top Center 提示文字" placement="top">
                <span class="annotation-text">
                  注<span>*</span>
                </span>
              </el-tooltip>
            </div> -->

            <div class="serial-port-line"></div>

            <el-button id="open-test-button"
              type="success" plain @click="openTest" :disabled="openTestButtonDisabled">
              开启ARD测试
            </el-button>
          </div>
        </el-card>
      </div>

      <div class="result-table-card" v-if="resultTableCard">
        <el-card>
          <div class="result-table-card-inside">
            <div class="channel-test-table" v-if="processList.length !== 0">
              <span>通道测试项</span>

              <el-table :data="processResultList" row-key="parentIndex" default-expand-all :tree-props="{children: 'children'}" border>
                <el-table-column  label="序号" prop="parentIndex" width="100" :resizable="false">
                </el-table-column>
                <el-table-column label="测试通道/数据类型" prop="testingChannel" width="225" :resizable="false">
                </el-table-column>
                <el-table-column label="数据个数" prop="dataNumber" :resizable="false">
                </el-table-column>
                <el-table-column label="偏移量" prop="dataOffset" :resizable="false">
                </el-table-column>
                <el-table-column label="标准值下限" prop="lowerLimit" width="100" :resizable="false">
                </el-table-column>
                <el-table-column label="标准值上限" prop="upperLimit" width="100" :resizable="false">
                </el-table-column>
                <el-table-column label="接收数值" prop="receivedValue" width="100" :resizable="false">
                </el-table-column>
                <el-table-column label="比对结果" width="150" :resizable="false">
                  <template slot-scope="scope">
                    <el-tag v-if="scope.row.comparisonResult !== ''" 
                      :type="scope.row.comparisonResult.type">
                      {{ scope.row.comparisonResult.text }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="步骤说明" prop="stepDescription" :resizable="false">
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-card>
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

      <span slot="footer">
        <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
      </span>
    </el-dialog>

    <el-drawer
      :visible.sync="scanDrawer"
      direction="ltr"
      size="40%"
      :show-close="false"
      :close-on-press-escape="false"
      :wrapperClosable="false"
      :withHeader="false"
      @opened="handleScanDrawerOpened">
      <div class="scan-drawer-container">
        <div class="scan-drawer-tip">
          <span>退出扫码流程请输入 "ExitScan" 并按下回车键</span>
        </div>

        <div class="scan-drawer-input">
          <el-input
            v-model="scannedBarcode"
            ref="scanDrawerInput"
            :placeholder="`${currentIndex + 1}`"
            @change="handleBarcodeChange">
          </el-input>
        </div>

        <div class="scan-drawer-table">
          <el-table :data="scanDrawerTableData" border :show-header="false">
            <el-table-column align="center" type="index" width="40px">
            </el-table-column>

            <el-table-column align="center" prop="barcodeContent"></el-table-column>
            <el-table-column align="center" prop="scannedBarcode"></el-table-column>

            <el-table-column align="center" width="80px">
              <template slot-scope="scope">
                <el-tag 
                  v-if="Object.keys(scope.row.result).length !== 0" 
                  :type="scope.row.result.type">
                  {{ scope.row.result.text }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-drawer>

    <el-dialog
      :visible.sync="completeDialogVisible"
      title="结束"
      width="35%"
      top="30vh"
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false">
      <div class="custom-container">
        <i :class="completeDialogIcon ? 'el-icon-success custom-green' : 'el-icon-error custom-red'"></i>
        <span class="custom-text">{{ completeDialogBody }}</span>
      </div>

      <span slot="footer">
        <el-button type="primary" @click="handleComplete">确 定</el-button>
      </span>
    </el-dialog>

    <el-dialog
      :visible.sync="faultDialogVisible"
      title="警告"
      width="35%"
      top="30vh"
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false">
      <div class="custom-container">
        <i class="iconfont icon-jinggao"></i>
        <span class="custom-text">设备故障，请重试！</span>
      </div>

      <span slot="footer">
        <el-button type="primary" @click="handleFault">确 定</el-button>
      </span>
    </el-dialog>

    <ShortcutKeyDialog 
      :dialogVisible="shortcutKeyDialogVisible" 
      @toggleShortcutKeyDialog="shortcutKeyDialogVisible = $event">
    </ShortcutKeyDialog>

  </div>
</template>

<script>
import { ipcRenderer } from 'electron'
import { showMessage, checkValueInRange, getCurrentDateWithoutSeparator, showNotification } from '@/utils'
import { SerialPort } from 'serialport'
import { channelArray } from '@/options/channelOptions'
import { ardOptions } from '@/options/ardOptions'
import { print } from '@/print/print'
const { ReadlineParser } = require('@serialport/parser-readline')

import ShortcutKeyDialog from '@/components/ShortcutKeyDialog.vue'
export default {
  components: { ShortcutKeyDialog },

  data() {
    return {
      testScheme: '',
      featureList: [],
      barcodeList: [],
      processList: [],
      isScan: false,
      isPrint: false,
      // ...
      dialogVisible: false,
      dialogBody: '',
      // ...
      scanDrawer: false,
      scannedBarcode: '',
      scannedBarcodeList: [],
      currentIndex: 0,
      scanDrawerTableData: [],
      // ...
      serialPortCard: false,
      selectedSerialPort: localStorage.getItem('selectedSerialPort') || '',
      serialPortList: [],
      serialPortSwitchValue: false,
      serialPort: null,
      // ...
      selectTestSchemeButtonDisabled: false,
      serialPortSelectDisabled: false,
      serialPortSwitchDisabled: false,
      openTestButtonDisabled: true,
      // ...
      resultTableCard: false,
      processResultList: [],
      ardResultList: [],
      // ...
      completeDialogVisible: false,
      completeDialogBody: '',
      completeDialogIcon: '',
      //...
      faultDialogVisible: false,
      // ...
      shortcutKeyDialogVisible: false
    }
  },

  methods: {
    logOut() {
      this.$router.replace({ path: '/login' })
    },

    openShortcutKeyDialog() {
      this.shortcutKeyDialogVisible = true
    },

    // 选择测试方案部分代码,向监视器发送id，做出处理
    selectTestScheme() {
      document.getElementById('select-test-scheme-button').blur()
      ipcRenderer.send('select-test-scheme-request')
    
    },

    //主进程返回状态，执行相应代码
    selectTestSchemeResponse(response) {
      switch (response.status) {
        case 'success':
          showMessage(response.message, 'success')

          // 清除状态
          this.closeSerialPort()
          Object.assign(this.$data, this.$options.data.call(this))

          // 将选择的txt文件中的对应数据赋值到这里
          this.testScheme = response.fileName
          const fileContentObject = JSON.parse(response.fileContent)
          this.featureList = fileContentObject.outputFeatureList     // 扫码打印选中状态
          this.barcodeList = fileContentObject.barcodeList           // 验证码
          this.processList = fileContentObject.outputProcessList     // 流程配置数组

          this.getIndexFromLocalStorage(this.testScheme)  // 更新索引

          // 打开接线图
          ipcRenderer.send('open-wiring-diagram-request', this.testScheme)

          this.isScan = this.featureList.includes('scan')
          this.scanDrawer = this.isScan
          this.serialPortCard = !this.isScan
          this.isPrint = this.featureList.includes('print')

          break
        case 'error':
          this.dialogBody = response.message + '<br>' + response.error
          this.dialogVisible = true

          break
        case 'canceled':
          showMessage(response.message, 'warning')

          break
      }
    },

    //从本地存储中获取指定测试方案的索引值，并根据需要更新该索引值
    getIndexFromLocalStorage(testScheme) {
      const quantityIndexList = JSON.parse(localStorage.getItem('quantityIndexList')) || []
      const currentDate = new Date().toISOString().split('T')[0]

      const foundObject = quantityIndexList.find(item => item.testScheme === testScheme)

      if (foundObject && foundObject.updatedDate === currentDate) {
        this.quantityIndex = parseInt(foundObject.quantityIndex, 10) + 1
      } else {
        this.quantityIndex = 1
      }

      // console.log(this.quantityIndex)
    },

    // 扫码抽屉部分代码
      // 处理抽屉打开时的逻辑
    handleScanDrawerOpened() {
      this.$nextTick(() => {
        this.$refs.scanDrawerInput.focus()
      })
      
      this.initializeScanDrawerTableData()
    },

    // 处理验证码输入框改变时的逻辑
    handleBarcodeChange() {
      const currentBarcodeObject = this.barcodeList[this.currentIndex]
      const currentScannedBarcode = this.scannedBarcode

      //退出不继续执行下面步骤
      if (currentScannedBarcode === 'ExitScan') {
        console.log('退出...')
        this.scanDrawer = false

        this.currentIndex = 0
        this.scannedBarcode = ''
        this.scannedBarcodeList = []
        this.scanDrawerTableData = []

        this.selectTestSchemeButtonDisabled = false

        return
      }

      // 输入验证码与数据中的验证码进行比较。显示结果 
      const result = this.determineResult(currentScannedBarcode, currentBarcodeObject)
      this.$set(this.scanDrawerTableData, this.currentIndex, {
        barcodeContent: currentBarcodeObject.barcodeContent,
        scannedBarcode: currentScannedBarcode,
        result: result
      })

      if (result.type === 'info' || result.type === 'success') {
        this.handleSuccessScan()
      } else {
        this.handleFailureScan()
      }
    },

    // 验证码对比结果逻辑
    determineResult(currentScannedBarcode, currentBarcodeObject) {
      if (currentBarcodeObject.barcodeMatch === 'false') {
        return { text: '通过', type: 'info' }
      }

      const isBarcodeMatch = currentBarcodeObject.barcodeContent === currentScannedBarcode
      const resultText = isBarcodeMatch ? '通过' : '未通过'
      const resultType = isBarcodeMatch ? 'success' : 'danger'

      return { text: resultText, type: resultType }
    },

    // 处理对比成功
    handleSuccessScan() {
      this.scannedBarcodeList.push(this.scannedBarcode)
      this.scannedBarcode = ''
      this.currentIndex++

      if (this.currentIndex === this.barcodeList.length) {
        showNotification('扫码流程通过', 'success')

        this.currentIndex = 0
        this.scanDrawerTableData = []

        // console.log('退出...')
        this.scanDrawer = false

        this.serialPortCard ? 
        (this.serialPortSwitchDisabled = false, this.openTestButtonDisabled = false) : (this.serialPortCard = true)
      }
    },

    // 处理对比失败
    async handleFailureScan() {
      this.currentIndex = 0
      this.scannedBarcode = ''
      this.scannedBarcodeList = []

      await new Promise(resolve => setTimeout(resolve, 1000))

      showNotification('扫码流程未通过', 'error')
      this.initializeScanDrawerTableData()
    },

    //设置抽屉表格中验证码的验证功能，result为通过与否
    initializeScanDrawerTableData() {
      this.scanDrawerTableData = this.barcodeList.map((barcodeObject) => ({
        barcodeContent: barcodeObject.barcodeContent,
        scannedBarcode: '',
        result: {}
      }))
    },

    // 串口卡片部分代码
    //获取串口
    fetchSerialPortList() {
      SerialPort.list().then((ports) => {
        this.serialPortList = ports.filter((element) => {
          return element.manufacturer !== 'Microsoft'
        })
      })
    },

    //将用户选择的串口保存到本地存储中
    saveSelectedSerialPort() {
      localStorage.setItem('selectedSerialPort', this.selectedSerialPort)
    },

    //串口状态判断控制
    handleSerialPortSwitchChange(value) {
      if (!value) {
        this.closeSerialPort()
        return
      }

      if (this.selectedSerialPort === '') {
        showMessage('请先选择串口', 'warning')
        this.serialPortSwitchValue = !this.serialPortSwitchValue
        return
      }

      this.openSerialPort()
    },

    //打开串口
    openSerialPort() {
      const serialPortConfig = { path: this.selectedSerialPort, baudRate: 115200, autoOpen: false }

      this.serialPort = new SerialPort(serialPortConfig)

      this.serialPort.open((error) => {
        if (error) {
          this.dialogBody = '通信测试失败<br>' + error
          this.dialogVisible = true
          this.serialPortSwitchValue = !this.serialPortSwitchValue
        } else {
          showMessage('通信测试成功', 'success')
          this.selectTestSchemeButtonDisabled = true
          this.serialPortSelectDisabled = true
          this.openTestButtonDisabled = false
        }
      })
    },

    //关闭串口
    closeSerialPort() {
      if (this.serialPort && this.serialPort.isOpen) {
        this.serialPort.close(() => {
          this.selectTestSchemeButtonDisabled = false
          this.serialPortSelectDisabled = false
          this.openTestButtonDisabled = true 
        })
      }
    },

    handleBeforeUnload() {
      this.closeSerialPort()
    },

    //开启测试部分代码
    async openTest() {
      document.getElementById('open-test-button').blur()
      
      this.serialPortSwitchDisabled = true
      this.openTestButtonDisabled = true
      this.resultTableCard = true

      this.initializationResultTableData() // 测试表格数据初始化函数

      let normalCompletion = true

      // 测试步骤如果正常则为true，如果出错则为发false
      if (this.processList.length > 0) {
        normalCompletion = await this.handleProcessList()
      }

      // 生成条形码
      const completeBarcode = 
      this.handleBarcodeGeneration(normalCompletion, this.testScheme, this.quantityIndex)

      // excel数据保存
      ipcRenderer.send('write-to-excel-request', {
        testScheme: this.testScheme,
        testResult: normalCompletion ? '成功' : '失败',
        completeBarcode,
        scannedBarcodeList: this.scannedBarcodeList,
        resultList: [...this.processResultList]
      })


      // localStorage更新 数量索引 + 1
      this.quantityIndex++
      this.updateIndexInLocalStorage(this.testScheme, this.quantityIndex)

      // 打印
      if (this.isPrint) { print(completeBarcode) }

      await new Promise(resolve => setTimeout(resolve, 1000))

      // 展示
      this.completeDialogBody = normalCompletion ? '测试通过' : '测试未通过'
      this.completeDialogIcon = normalCompletion
      this.completeDialogVisible = true
    },

    // openTest函数结果数组初始化
    initializationResultTableData() {
      this.processResultList = this.updateProcessList(this.processList)  // processResultList表格数据
    },


    updateProcessList(processList) {
      const updatedList = processList.map((item,index) => {
        if (item.instruction) {
          if (item.hasOwnProperty('children') && Array.isArray(item.children) && item.children.length > 0) {
            const parentIndex = index + 1
            const { dataType, dataNumber, dataOffset } = this.splitInstruction(item.instruction)
            const matchingType = ardOptions.find(option => option.value === dataType)

            const childUpdatedList = item.children.map((child,ind) => {
              if (child.instruction) {
                const childIndex = parentIndex + '-' + (ind + 1)
                const { dataType, dataNumber, dataOffset } = this.splitInstruction(child.instruction)
                const matchingType = ardOptions.find(option => option.value === dataType)

                return {
                  parentIndex: childIndex,
                  testingChannel: matchingType.label,
                  dataNumber: parseInt(dataNumber, 16),
                  dataOffset: parseInt(dataOffset, 16),
                  lowerLimit: child.lowerLimit,
                  upperLimit: child.upperLimit,
                  receivedValue: '',
                  comparisonResult: '',
                  stepDescription: child.stepDescription,
                }
              }else {
                const childIndex = parentIndex + '-' + (ind + 1)
                const matchingChildChannel = channelArray.find(channel => channel.value === child.testingChannel)

                return {
                  parentIndex: childIndex,
                  testingChannel: matchingChildChannel.label,
                  dataNumber: child.dataNumber,
                  dataOffset: child.dataOffset,
                  stepDescription: child.stepDescription,
                  lowerLimit: child.lowerLimit,
                  upperLimit: child.upperLimit,
                  receivedValue: '',
                  comparisonResult: '',
                }
              }
            })
            return {
              parentIndex: parentIndex,
              testingChannel: matchingType.label,
              dataNumber: parseInt(dataNumber, 16),
              dataOffset: parseInt(dataOffset, 16),
              lowerLimit: item.lowerLimit,
              upperLimit: item.upperLimit,
              receivedValue: '',
              comparisonResult: '',
              stepDescription: item.stepDescription,
              children: childUpdatedList
            }
          }else {
            const parentIndex = index + 1
            const { dataType, dataNumber, dataOffset } = this.splitInstruction(item.instruction)
            const matchingType = ardOptions.find(option => option.value === dataType)

            return {
              parentIndex: parentIndex,
              testingChannel: matchingType.label,
              dataNumber: parseInt(dataNumber, 16),
              dataOffset: parseInt(dataOffset, 16),
              lowerLimit: item.lowerLimit,
              upperLimit: item.upperLimit,
              receivedValue: '',
              comparisonResult: '',
              stepDescription: item.stepDescription,
              children: []
            }
          }
        }else {
          if (item.hasOwnProperty('children') && Array.isArray(item.children) && item.children.length > 0) {
            const parentIndex = index + 1
            const matchingChannel = channelArray.find(channel => channel.value === item.testingChannel)

            const childUpdatedList = item.children.map((child, ind) => {
              if (child.instruction) {
                const childIndex = parentIndex + '-' + (ind + 1)
                const { dataType, dataNumber, dataOffset } = this.splitInstruction(child.instruction)
                const matchingType = ardOptions.find(option => option.value === dataType)

                return {
                  parentIndex: childIndex,
                  testingChannel: matchingType.label,
                  dataNumber: parseInt(dataNumber, 16),
                  dataOffset: parseInt(dataOffset, 16),
                  lowerLimit: child.lowerLimit,
                  upperLimit: child.upperLimit,
                  receivedValue: '',
                  comparisonResult: '',
                  stepDescription: child.stepDescription,
                }
              }else {
                const childIndex = parentIndex + '-' + (ind + 1)
                const matchingChildChannel = channelArray.find(channel => channel.value === child.testingChannel)

                return {
                  parentIndex: childIndex,
                  testingChannel: matchingChildChannel.label,
                  dataNumber: child.dataNumber,
                  dataOffset: child.dataOffset,
                  lowerLimit: child.lowerLimit,
                  upperLimit: child.upperLimit,
                  receivedValue: '',
                  comparisonResult: '',
                  stepDescription: child.stepDescription,
                }
              }
            })
            return {
              parentIndex: parentIndex,
              testingChannel: matchingChannel.label,
              dataNumber: item.dataNumber,
              dataOffset: item.dataOffset,
              lowerLimit: item.lowerLimit,
              upperLimit: item.upperLimit,
              receivedValue: '',
              comparisonResult: '',
              stepDescription: item.stepDescription,
              children: childUpdatedList
            }
          }else {
            const parentIndex = index + 1
            const matchingChannel = channelArray.find(channel => channel.value === item.testingChannel)

            return {
              parentIndex: parentIndex,
              testingChannel: matchingChannel.label,
              dataNumber: item.dataNumber,
              dataOffset: item.dataOffset,
              lowerLimit: item.lowerLimit,
              upperLimit: item.upperLimit,
              receivedValue: '',
              comparisonResult: '',
              stepDescription: item.stepDescription,
              children: []
            }
          }

        }
      })

      return updatedList
    },

    //从instruction中提取字符，后续使用，更新ard数组中使用
    splitInstruction(instruction) {
      const dataType = instruction.substring(2, 4)
      const dataNumber = instruction.substring(4, 6)
      const dataOffset = instruction.substring(6, 8)

      return { dataType, dataNumber, dataOffset }
    },

    async handleProcessList() {
      let normalCompletion = true 

      // 遍历数组，每个元素，将其发送到串口，等待从串口接收到的数据，并将接收到的值赋给 receivedValue，检验通过与否。
      for (let i = 0; i < this.processList.length; i++) {
        const item = this.processList[i]

        try {
          // 在延时期间持续发送和接收数据
          const result = await this.timeoutPromise(
            this.repeatSendDuringDelay(item, i, item.stepDelay),  // 实际的异步操作
            Number(item.stepDelay) + 3000,  // 定时器设定的超时时间
          )

          if (!result) {
            normalCompletion = false
            break
          }
        }catch(error) {
          if (error.message === 'Timeout: Result not received within time limit') {
            this.faultDialogVisible = true
            normalCompletion = false
            break  // 退出循环
          }
        }
      }

      return normalCompletion
    },

    async timeoutPromise(promise, timeout) {
      const timeoutError = new Error('Timeout: Result not received within time limit')
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(timeoutError), timeout)
      );
      return Promise.race([promise, timeoutPromise])
    },

    async repeatSendDuringDelay(item, i, delay) {
      const startTime = Date.now()
      const endTime = startTime + Number(delay)

      while (Date.now() < endTime) {
        const hexBuffer = Buffer.from(item.testingChannel || item.instruction, 'hex')  // 发送的数据
        this.serialPort.write(hexBuffer)

        const receivedValue = await this.handleSerialPortReceived()
        console.log(receivedValue)
        this.processResultList[i].receivedValue = receivedValue

        if (item.dataMatch === 'true') {
          if (!checkValueInRange(item.lowerLimit, item.upperLimit, receivedValue)) {
            this.processResultList[i].comparisonResult = { text: '未通过', type: 'danger' }
            return false  // 如果检测失败，提前退出
          }
          this.processResultList[i].comparisonResult = { text: '通过', type: 'success' }
        }else {
          this.processResultList[i].comparisonResult = { text: '通过', type: 'info' }
        }

        // 处理子步骤
        if (item.children && Array.isArray(item.children) && item.children.length > 0) {
          for (let j = 0; j < item.children.length; j++) {
            const childItem = item.children[j]
            const childHexBuffer = Buffer.from(childItem.testingChannel || childItem.instruction, 'hex')
            this.serialPort.write(childHexBuffer)
            const childReceivedValue = await this.handleSerialPortReceived()
            this.processResultList[i].children[j].receivedValue = childReceivedValue

            if (childItem.dataMatch === 'true') {
              if (!checkValueInRange(childItem.lowerLimit, childItem.upperLimit, childReceivedValue)) {
                this.processResultList[i].children[j].comparisonResult = { text: '未通过', type: 'danger' }
                return false  // 如果检测失败，提前退出
              }
              this.processResultList[i].children[j].comparisonResult = { text: '通过', type: 'success' }
            }else {
              this.processResultList[i].children[j].comparisonResult = { text: '通过', type: 'info' }
            }

          }
        }

        // 短暂等待，避免过于频繁的发送
        await new Promise(resolve => setTimeout(resolve, 5));  // 可以根据需要调整等待时间
      }

      return true
    },

    //串口接收函数，与设置内容进行数据对比
    handleSerialPortReceived() {
      return new Promise((resolve) => {
        const parser = this.serialPort.pipe(new ReadlineParser({ delimiter: '\r\n' }))
        parser.on('data', (data) => {
          resolve(data)
        })
      })
    },

    handleBarcodeGeneration(normalCompletion, testScheme, quantityIndex) {
      const currentDateWithoutSeparator = getCurrentDateWithoutSeparator()
      const paddedQuantityIndex = String(quantityIndex).padStart(4, '0')

      if (normalCompletion) {
        return testScheme + currentDateWithoutSeparator + paddedQuantityIndex
      } else {
        return 'Fail' + testScheme + currentDateWithoutSeparator + paddedQuantityIndex
      }
    },

    writeToExcelResponse(response) {
      const type = response.status === 'success' ? response.status : 'error'
      showNotification(response.message, type)
    },

    updateIndexInLocalStorage(testScheme, quantityIndex) {
      const currentDate = new Date().toISOString().split('T')[0]
      const quantityIndexList = JSON.parse(localStorage.getItem('quantityIndexList')) || []

      quantityIndex = quantityIndex === 10000 ? 0 : quantityIndex - 1

      const foundIndex = quantityIndexList.findIndex(item => item.testScheme === testScheme)

      if (foundIndex !== -1) {
        quantityIndexList[foundIndex].quantityIndex = quantityIndex
        quantityIndexList[foundIndex].updatedDate = currentDate
      } else {
        quantityIndexList.push({
          testScheme,
          quantityIndex: quantityIndex,
          updatedDate: currentDate
        })
      }

      localStorage.setItem('quantityIndexList', JSON.stringify(quantityIndexList))
    },

    handleComplete() {
      this.completeDialogVisible = false

      if (this.isScan) {
        this.scanDrawer = true
        this.scannedBarcodeList = []
      } else {
        this.serialPortSwitchDisabled = this.openTestButtonDisabled = false
      }
    },
    
    handleFault() {
      this.faultDialogVisible = false
    }
  },

  mounted() {
    window.addEventListener('beforeunload', this.handleBeforeUnload)

    ipcRenderer.on('select-test-scheme-response', (event, response) => {
      this.selectTestSchemeResponse(response)
    })

    ipcRenderer.on('write-to-excel-response', (event, response) => {
      this.writeToExcelResponse(response)
    })
  },

  beforeDestroy() {
    window.removeEventListener('beforeunload', this.handleBeforeUnload)

    this.closeSerialPort()

    ipcRenderer.removeAllListeners('select-test-scheme-response')
    ipcRenderer.removeAllListeners('write-to-excel-response')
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
  padding: 40px 50px;
}

/* ...... */
.test-scheme-selection-container {
  display: flex;
  flex-direction: row;
  margin-bottom: 40px;
}

#select-test-scheme-button {
  margin: 0px 80px;
}

.el-tag {
  height: 100%;
  font-weight: bold;
  display: flex;
  align-items: center;
}

/* ...... */
.serial-port-card {
  margin-bottom: 40px;
}

.serial-port-card-inside {
  display: flex;
  flex-direction: row;
}

.serial-port-select,
.serial-port-switch {
  margin-right: 100px;
  display: flex;
  align-items: center;
  /* border: 1px solid black; */
}

.serial-port-line {
  width: 2px;
  margin-right: 100px;
  background-color: rgb(125, 126, 127);
}

.serial-port-annotation {
  display: flex;
  align-items: center;
  color: rgba(128, 128, 128, 0.901);
  font-size: 20px;
  font-family: monospace;
  margin-right: 50px;
}

.annotation-text {
  position: relative;
  display: inline-block;
}

.annotation-text > span {
  position: absolute;
  top: -5px;
  right: -8px;
  font-size: smaller;
}

.serial-port-select > span,
.serial-port-switch > span {
  font-size: 20px;
  font-family: monospace;
  margin-right: 25px;
}

/* ...... */
.dialog-span {
  color: red;
  font-size: 20px;
  font-family: monospace;
}

/* ...... */
.scan-drawer-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.scan-drawer-tip {
  padding: 40px 0px;
  font-size: 20px;
  font-family: monospace;
  text-align: center;
  border-bottom: 2px solid lightgray;
}

.scan-drawer-input {
  padding: 40px 80px;
  border-bottom: 2px solid lightgray;
}

.scan-drawer-table {
  flex-grow: 1;
  padding: 40px 40px;
}

/* ...... */
.channel-test-table,
.internal-data-table {
  padding: 20px 40px;
}

.channel-test-table > span,
.internal-data-table > span {
  font-size: 20px;
  font-family: monospace;
  margin-bottom: 20px;
  display: block;
  /* border: 1px solid black; */
}

/* ...... */
.custom-container {
  display: flex;
  /* border: 1px solid black; */
}

.custom-green {
  color: #67C23A;
  font-size: 25px;
}

.custom-red {
  color: #F56C6C;
  font-size: 25px;
}

.custom-text {
  margin-left: 20px;
  color: black;
  font-size: 20px;
  font-family: monospace;
  /* border: 1px solid black; */
}
</style>
