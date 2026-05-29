// src/constants/ldfOptionsConfig.js

const LDF_OPTIONS_CONFIG = [
  {
    label: 'Gross/Ceded',
    name: 'Gross/Ceded',
    options: [
      { value: 'Gross', label: 'Gross' },
      { value: 'Ceded Treaty', label: 'Ceded Treaty' },
      { value: 'Ceded Fac', label: 'Ceded Fac' },
      { value: 'Non-RI', label: 'Non-RI' },
    ],
  },
  {
    label: 'Ceded Type',
    name: 'Ceded Type',
    options: [],
    conditional: true,
    getOptions: (grossCeded) => {
      if (grossCeded === 'Gross') return [{ value: 'Gross', label: 'Gross' }];
      if (grossCeded === 'Ceded Treaty') return [
        { value: 'RI QS', label: 'RI QS' },
        { value: 'RI XOL', label: 'RI XOL' },
      ];
      if (grossCeded === 'Ceded Fac') return [
        { value: 'RI FAC', label: 'RI FAC' },
      ];
      if (grossCeded === 'Non-RI') return [
        { value: 'Non-RI', label: 'Non-RI' },
      ];
      return [];
    },
  },
  {
    label: 'Development Period',
    name: 'Development Period',
    options: [
      { value: 'Yearly', label: 'Yearly' },
      { value: 'Quarterly', label: 'Quarterly' },
      { value: 'Monthly', label: 'Monthly' },
    ],
  },
  {
    label: 'Triangle Type',
    name: 'Triangle Type',
    options: [
      { value: 'Incurred Loss', label: 'Incurred Loss' },
      { value: 'Paid Loss', label: 'Paid Loss' },
      { value: 'Reported Claims', label: 'Reported Claims' },
      { value: 'Settled Claims', label: 'Settled Claims' },
    ],
  },
];

export default LDF_OPTIONS_CONFIG;
