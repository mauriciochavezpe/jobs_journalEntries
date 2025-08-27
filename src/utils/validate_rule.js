const rule_CAB = {
    jdtnum: {
        name: "JdtNum",
        type: 'number',
        options: {
            required: true
        }
    },
    memo: {
        name: "Memo",
        type: 'string',
        options: {
            required: true
        }
    },
    taxdate: {
        name: "TaxDate",
        type: 'date',
        options: {
            required: true,
            formatter: 'YYYYMMDD'
        }
    },
    referencedate: {
        name: "ReferenceDate",

        type: 'date',
        options: {
            required: true,
            formatter: 'YYYYMMDD'

        }
    },
    duedate: {
        name: "DueDate",
        type: 'date',
        options: {
            required: true,
            formatter: 'YYYYMMDD'
        }
    },
    projectcode: {
        name: "ProjectCode",

        type: 'string',
        options: {
            required: false
        }
    },
    reference2: {
        name: "Reference2",

        type: 'string',
        options: {
            required: false
        }
    },
    reference: {
        name: "Reference",

        type: 'string',
        options: {
            required: false
        }
    },
    transactioncode: {
        name: "TransactionCode",
        type: 'string',
        options: {
            required: true
        }
    }

}

const rule_DET = {
    parentkey: {
        name: "ParentKey",

        type: 'number',
        options: {
            required: true
        }
    },
    linenum: {
        name: "LineNum",

        type: 'number',
        options: {
            required: true
        }
    },
    accountcode: {
        name: "AccountCode",

        type: 'string',
        options: {
            required: true
        }
    },
    shortname: {
        name: "ShortName",

        type: 'string',
        options: {
            required: false
        }
    },
    linememo: {
        name: "LineMemo",

        type: 'string',
        options: {
            required: false,
            default: '',
        }
    },
    duedate: {
        name: "DueDate",

        type: 'date',
        options: {
            required: true,
            formatter: 'YYYYMMDD'
        }
    },
    taxdate: {
        name: "TaxDate",

        type: 'date',
        options: {
            required: true,
            formatter: 'YYYYMMDD'

        }
    },
    vatdate: {
        name: "VatDate",

        type: 'string',
        options: {
            required: true,
            formatter: 'YYYYMMDD'

        }
    },
    u_infope01: {
        name: "U_INFOPE01",

        type: 'string',
        options: {
            required: false
        }
    },
    u_infope02: {
        name: "U_INFOPE02",

        type: 'string',
        options: {
            required: false,

        }
    },
    referencedate2: {
        name: "ReferenceDate2",

        type: 'date',
        options: {
            required: false,
            formatter: 'YYYYMMDD'
        }
    },
    fccurrency: {
        name: "FCCurrency",

        type: 'string',
        options: {
            required: false
        }
    },
    debit: {
        name: "Debit",

        type: 'number',
        options: {
            required: false
        }
    },
    credit: {
        name: "Credit",

        type: 'number',
        options: {
            required: false
        }
    },
    reference2: {
        name: "Reference2",

        type: 'string',
        options: {
            required: false
        }
    },

    costingcode: {
        name: "CostingCode",

        type: 'string',
        options: {
            required: false
        }
    },
    projectcode: {
        name: "ProjectCode",

        type: 'string',
        options: {
            required: false
        }
    },
    reference1: {
        name: "Reference1",

        type: 'string',
        options: {
            required: false
        }
    },

}

export { rule_CAB, rule_DET }