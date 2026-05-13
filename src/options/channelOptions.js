export const channelOptions = [
  {
    value: 'ardOptions',
    label: 'Ard数据',
    children: [
      {value: '01',label: '_Bool'}, 
      {value: '02',label: 'char'}, 
      {value: '03',label: 'uint16'}, 
      {value: '04',label: 'int16'}, 
      {value: '05',label: 'uint32'}, 
      {value: '06',label: 'int32'}, 
      {value: '07',label: 'float'}
    ]
  },
  {
    value: 'relay_channel',
    label: '继电器通道',
    children: [
      {value: '01010101', label: '1-on'}, {value: '01010201', label: '2-on'},
      {value: '01010301', label: '3-on'}, {value: '01010401', label: '4-on'},
      {value: '01010501', label: '5-on'}, {value: '01010601', label: '6-on'},
      {value: '01010701', label: '7-on'}, {value: '01010801', label: '8-on'},
      {value: '01010901', label: '9-on'}, {value: '01010A01', label: '10-on'},
      {value: '01010B01', label: '11-on'}, {value: '01010C01', label: '12-on'},
      {value: '01010D01', label: '13-on'}, {value: '01010E01', label: '14-on'},
      {value: '01010F01', label: '15-on'}, {value: '01011001', label: '16-on'},
      {value: '01010102', label: '1-off'}, {value: '01010202', label: '2-off'},
      {value: '01010302', label: '3-off'}, {value: '01010402', label: '4-off'},
      {value: '01010502', label: '5-off'}, {value: '01010602', label: '6-off'},
      {value: '01010702', label: '7-off'}, {value: '01010802', label: '8-off'},
      {value: '01010902', label: '9-off'}, {value: '01010A02', label: '10-off'},
      {value: '01010B02', label: '11-off'}, {value: '01010C02', label: '12-off'},
      {value: '01010D02', label: '13-off'}, {value: '01010E02', label: '14-off'},
      {value: '01010F02', label: '15-off'}, {value: '01011002', label: '16-off'},
    ]
  },
  {
    value: 'voltage_channel_1',
    label: '可采 0-6.5V 电压通道',
    children: [
      {value: '01021101', label: '1'}, {value: '01021201', label: '2'},
      {value: '01021301', label: '3'}, {value: '01021401', label: '4'}
    ]
  },
  {
    value: 'voltage_channel_2',
    label: '可采 6.5-50V 电压通道',
    children: [
      {value: '01021501', label: '1'}, {value: '01021601', label: '2'},
      {value: '01021701', label: '3'}, {value: '01021801', label: '4'},
      {value: '01021901', label: '5'}, {value: '01021A01', label: '6'},
      {value: '01021B01', label: '7'}, {value: '01021C01', label: '8'}
    ]
  },
  {
    value: 'voltage_channel_3',
    label: '可采 50-100V 电压通道',
    children: [
      {value: '01021D01', label: '1'}, {value: '01021E01', label: '2'},
      {value: '01021F01', label: '3'}, {value: '01022001', label: '4'},
      {value: '01022101', label: '5'}, {value: '01022201', label: '6'},
      {value: '01022301', label: '7'}, {value: '01022401', label: '8'}
    ]
  },
  {
    value: 'voltage_channel_4',
    label: '可采 100-150V 电压通道',
    children: [
      {value: '01022501', label: '1'}, {value: '01022601', label: '2'}
    ]
  },
  {
    value: 'voltage_channel_5',
    label: '可采 150-1000V 电压通道',
    children: [
      {value: '01022701', label: '1'}, {value: '01022801', label: '2'}
    ]
  },
  {
    value: 'voltage_channel_6',
    label: '可采 AC220V 电压通道',
    children: [
      {value: '01022901', label: '1'}, {value: '01022A01', label: '2'}
    ]
  },
  {
    value: 'voltage_channel_7',
    label: '可采 AC380V 电压通道',
    children: [
      {value: '01022B01', label: '1'}, {value: '01022C01', label: '2'}
    ]
  },
  {
    value: '01022D01',
    label: '可采 0-5A 电流通道'
  },
  {
    value: '01022E01',
    label: '可采 0-20A 电流通道'
  },
  {
    value: '01022F01',
    label: '可采 0-30A 电流通道'
  },
  {
    value: '01023001',
    label: '可采 0-100A 电流通道'
  }
]

export const channelArray = generateModifiedArray(channelOptions)

function generateModifiedArray(options, prefix = '') {
  const resultArray = []

  options.forEach(option => {
    if (option.children) {
      resultArray.push(...generateModifiedArray(option.children, `${prefix}${option.label}-`))
    } else {
      resultArray.push({
        value: option.value,
        label: `${prefix}${option.label}`
      })
    }
  })

  return resultArray
}
