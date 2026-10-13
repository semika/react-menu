const templates =[
  {
    "id": "evt-tmpl-001",
    "event_type": "USER_SIGNUP",
    "name": "User Signup",
    "description": "Triggered when a new user registers with the e-commerce site",
    "condition_schema": [],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_DISCOUNT"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_DISCOUNT": {
        "fields": [
          {
            "field": "discount_id",
            "label": "Pre-configured Discount ID",
            "data_type": "UUID",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "user_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [],
    "store_scope": "MERCHANT_ONLY"
  },
  {
    "id": "evt-tmpl-002",
    "event_type": "ORDER_PLACED",
    "name": "Place an order and get rewarded",
    "description": "Triggered when a customer places an order. Supports conditions on order total, item count, payment method, fulfillment method, and purchased product, brand, and category.",
    "condition_schema": [
      {
        "field": "order_total",
        "label": "Order Total",
        "data_type": "DECIMAL",
        "operators": [
          "GREATER_THAN",
          "LESS_THAN",
          "EQUALS",
          "GREATER_THAN_OR_EQUAL",
          "LESS_THAN_OR_EQUAL"
        ],
        "required": false
      },
      {
        "field": "item_count",
        "label": "Number of Items",
        "data_type": "INTEGER",
        "operators": [
          "GREATER_THAN",
          "EQUALS",
          "GREATER_THAN_OR_EQUAL",
          "LESS_THAN_OR_EQUAL"
        ],
        "required": false
      },
      {
        "field": "payment_method",
        "label": "Payment Method",
        "data_type": "STRING",
        "operators": [
          "EQUALS",
          "IN",
          "NOT_EQUALS"
        ],
        "options": [
          "CREDIT_CARD",
          "DEBIT_CARD",
          "CASH",
          "ONLINE",
          "E_WALLET",
          "ACH"
        ],
        "required": false
      },
      {
        "field": "product_id",
        "label": "Product ID",
        "data_type": "STRING",
        "operators": [
          "CONTAINS_ANY"
        ],
        "required": false
      },
      {
        "field": "brand_id",
        "label": "Brand ID",
        "data_type": "STRING",
        "operators": [
          "CONTAINS_ANY"
        ],
        "required": false
      },
      {
        "field": "category_id",
        "label": "Category ID",
        "data_type": "STRING",
        "operators": [
          "CONTAINS_ANY"
        ],
        "required": false
      },
      {
        "field": "fulfillment_method",
        "label": "Fulfillment Method",
        "data_type": "STRING",
        "operators": [
          "EQUALS",
          "IN",
          "NOT_EQUALS"
        ],
        "options": [
          "DELIVERY",
          "IN_STORE_PICKUP",
          "CURBSIDE_PICKUP",
          "SAMEDAY_DELIVERY"
        ],
        "required": false
      }
    ],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_DISCOUNT",
      "ADD_POINTS_MULTIPLIED"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_DISCOUNT": {
        "fields": [
          {
            "field": "discount_id",
            "label": "Pre-configured Discount ID",
            "data_type": "UUID",
            "required": true
          }
        ]
      },
      "ADD_POINTS_MULTIPLIED": {
        "fields": [
          {
            "field": "multiplier",
            "label": "Points Multiplier",
            "data_type": "DECIMAL",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "order_id": {
        "type": "STRING",
        "required": true
      },
      "user_id": {
        "type": "STRING",
        "required": true
      },
      "store_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/orders/{order_id}",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "order_id": "$.payload.order_id"
        },
        "output_mapping": {
          "order_total": "$.total_amount",
          "payment_method": "$.payment_method",
          "order_status": "$.status",
          "item_count": "$.item_count",
          "product_id": "$.items[*].product_id",
          "brand_id": "$.items[*].brand_id",
          "category_id": "$.items[*].category_id",
          "items": "$.items",
          "fulfillment_method": "$.fulfillment_method",
          "order_net_total": "$.net_total"
        }
      }
    ],
    "store_scope": "STORE_LEVEL"
  },
  {
    "id": "evt-tmpl-003",
    "event_type": "AFTER_NTH_ORDER_PLACEMENT",
    "name": "After Nth Order Placement",
    "description": "Triggered when a customer places an order. Evaluates whether the user has reached the Nth order count. Also covers the first-order use case — configure order_count EQUALS 1 for first-order rewards.",
    "condition_schema": [
      {
        "field": "order_count",
        "label": "Total Order Count",
        "data_type": "INTEGER",
        "operators": [
          "EQUALS",
          "GREATER_THAN_OR_EQUAL"
        ],
        "required": true
      },
      {
        "field": "order_total",
        "label": "Order Total",
        "data_type": "DECIMAL",
        "operators": [
          "GREATER_THAN",
          "GREATER_THAN_OR_EQUAL",
          "LESS_THAN",
          "EQUALS"
        ],
        "required": false
      }
    ],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_DISCOUNT",
      "ADD_POINTS_MULTIPLIED"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_DISCOUNT": {
        "fields": [
          {
            "field": "discount_id",
            "label": "Pre-configured Discount ID",
            "data_type": "UUID",
            "required": true
          }
        ]
      },
      "ADD_POINTS_MULTIPLIED": {
        "fields": [
          {
            "field": "multiplier",
            "label": "Points Multiplier",
            "data_type": "DECIMAL",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "order_id": {
        "type": "STRING",
        "required": true
      },
      "user_id": {
        "type": "STRING",
        "required": true
      },
      "store_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/users/{user_id}/order-count",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "user_id": "$.user_id"
        },
        "output_mapping": {
          "order_count": "$.order_count"
        }
      },
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/orders/{order_id}",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "order_id": "$.payload.order_id"
        },
        "output_mapping": {
          "order_total": "$.total_amount",
          "order_net_total": "$.net_total"
        }
      }
    ],
    "store_scope": "STORE_LEVEL"
  },
  {
    "id": "evt-tmpl-004",
    "event_type": "DIRECT_ONLINE_PAYMENT",
    "name": "Make an Online or E-Wallet Payment and get rewarded",
    "description": "Triggered when a user makes a direct online or e-wallet payment. Covers ACH, Credit Card, Debit Card, and E-Wallet payment methods.",
    "condition_schema": [
      {
        "field": "payment_method",
        "label": "Payment Method",
        "data_type": "STRING",
        "operators": [
          "EQUALS",
          "IN"
        ],
        "options": [
          "ACH",
          "CREDIT_CARD",
          "DEBIT_CARD",
          "E_WALLET"
        ],
        "required": false
      },
      {
        "field": "payment_amount",
        "label": "Payment Amount",
        "data_type": "DECIMAL",
        "operators": [
          "GREATER_THAN",
          "GREATER_THAN_OR_EQUAL",
          "LESS_THAN",
          "EQUALS"
        ],
        "required": false
      }
    ],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_POINTS_MULTIPLIED"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_POINTS_MULTIPLIED": {
        "fields": [
          {
            "field": "multiplier",
            "label": "Points Multiplier",
            "data_type": "DECIMAL",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "order_id": {
        "type": "STRING",
        "required": true
      },
      "user_id": {
        "type": "STRING",
        "required": true
      },
      "store_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [
      {
        "source": "PAYMENT_SERVICE",
        "endpoint": "/v1.0/payments/{merchant_id}/orders/{order_id}/payment-details",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "order_id": "$.payload.order_id"
        },
        "output_mapping": {
          "payment_amount": "$.amount",
          "payment_method": "$.payment_method",
          "order_net_total": "$.net_total"
        }
      }
    ],
    "store_scope": "STORE_LEVEL"
  },
  {
    "id": "evt-tmpl-005",
    "event_type": "PWA_APP_INSTALL",
    "name": "Install the PWA App and get rewarded",
    "description": "Triggered when a user installs the Progressive Web App.",
    "condition_schema": [],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_DISCOUNT"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_DISCOUNT": {
        "fields": [
          {
            "field": "discount_id",
            "label": "Pre-configured Discount ID",
            "data_type": "UUID",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "user_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [],
    "store_scope": "MERCHANT_ONLY"
  },
  {
    "id": "evt-tmpl-006",
    "event_type": "REFER_A_FRIEND",
    "name": "Refer a friend and get rewarded",
    "description": "Triggered when a referred friend places an order. Reward goes to the referrer.",
    "condition_schema": [
      {
        "field": "order_total",
        "label": "Referred Order Total",
        "data_type": "DECIMAL",
        "operators": [
          "GREATER_THAN",
          "GREATER_THAN_OR_EQUAL",
          "EQUALS"
        ],
        "required": false
      }
    ],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_POINTS_MULTIPLIED"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_POINTS_MULTIPLIED": {
        "fields": [
          {
            "field": "multiplier",
            "label": "Points Multiplier",
            "data_type": "DECIMAL",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "user_id": {
        "type": "STRING",
        "required": true,
        "description": "The referrer user ID"
      },
      "referred_user_id": {
        "type": "STRING",
        "required": true
      },
      "order_id": {
        "type": "STRING",
        "required": true
      },
      "store_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/orders/{order_id}",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "order_id": "$.payload.order_id"
        },
        "output_mapping": {
          "order_total": "$.total_amount",
          "order_net_total": "$.net_total"
        }
      }
    ],
    "store_scope": "STORE_LEVEL"
  },
  {
    "id": "evt-tmpl-007",
    "event_type": "ORDER_PLACED_ON_BIRTHDAY",
    "name": "Place an order on your birthday and get rewarded",
    "description": "Triggered when a user places an order on their birthday. The challenge service independently verifies the birthday by enriching from AUTH_SERVICE.",
    "fixed_conditions": [
      {
        "field": "is_birthday",
        "operator": "EQUALS",
        "value": "true",
        "data_type": "BOOLEAN"
      }
    ],
    "condition_schema": [
      {
        "field": "order_total",
        "label": "Order Total",
        "data_type": "DECIMAL",
        "operators": [
          "GREATER_THAN",
          "LESS_THAN",
          "EQUALS",
          "GREATER_THAN_OR_EQUAL",
          "LESS_THAN_OR_EQUAL"
        ],
        "required": false
      },
      {
        "field": "item_count",
        "label": "Number of Items",
        "data_type": "INTEGER",
        "operators": [
          "GREATER_THAN",
          "EQUALS",
          "GREATER_THAN_OR_EQUAL",
          "LESS_THAN_OR_EQUAL"
        ],
        "required": false
      },
      {
        "field": "payment_method",
        "label": "Payment Method",
        "data_type": "STRING",
        "operators": [
          "EQUALS",
          "IN",
          "NOT_EQUALS"
        ],
        "options": [
          "CREDIT_CARD",
          "DEBIT_CARD",
          "CASH",
          "ONLINE",
          "E_WALLET",
          "ACH"
        ],
        "required": false
      },
      {
        "field": "product_id",
        "label": "Product ID",
        "data_type": "STRING",
        "operators": [
          "CONTAINS_ANY"
        ],
        "required": false
      },
      {
        "field": "brand_id",
        "label": "Brand ID",
        "data_type": "STRING",
        "operators": [
          "CONTAINS_ANY"
        ],
        "required": false
      },
      {
        "field": "category_id",
        "label": "Category ID",
        "data_type": "STRING",
        "operators": [
          "CONTAINS_ANY"
        ],
        "required": false
      },
      {
        "field": "fulfillment_method",
        "label": "Fulfillment Method",
        "data_type": "STRING",
        "operators": [
          "EQUALS",
          "IN",
          "NOT_EQUALS"
        ],
        "options": [
          "DELIVERY",
          "IN_STORE_PICKUP",
          "CURBSIDE_PICKUP",
          "SAMEDAY_DELIVERY"
        ],
        "required": false
      }
    ],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_DISCOUNT",
      "ADD_POINTS_MULTIPLIED"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_DISCOUNT": {
        "fields": [
          {
            "field": "discount_id",
            "label": "Pre-configured Discount ID",
            "data_type": "UUID",
            "required": true
          }
        ]
      },
      "ADD_POINTS_MULTIPLIED": {
        "fields": [
          {
            "field": "multiplier",
            "label": "Points Multiplier",
            "data_type": "DECIMAL",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "order_id": {
        "type": "STRING",
        "required": true
      },
      "user_id": {
        "type": "STRING",
        "required": true
      },
      "store_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [
      {
        "source": "AUTH_SERVICE",
        "endpoint": "/v1.0/auth/{merchant_id}/users/{user_id}/profile",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "user_id": "$.user_id"
        },
        "output_mapping": {
          "is_birthday": "$.is_birthday"
        }
      },
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/orders/{order_id}",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "order_id": "$.payload.order_id"
        },
        "output_mapping": {
          "order_total": "$.total_amount",
          "payment_method": "$.payment_method",
          "order_status": "$.status",
          "item_count": "$.item_count",
          "product_id": "$.product_ids",
          "brand_id": "$.brand_ids",
          "category_id": "$.category_ids",
          "fulfillment_method": "$.fulfillment_method",
          "order_net_total": "$.net_total"
        }
      }
    ],
    "store_scope": "STORE_LEVEL"
  },
  {
    "id": "evt-tmpl-008",
    "event_type": "FIRST_ORDER_PLACED_ON_BIRTHDAY",
    "name": "Place your first order on your birthday and get rewarded",
    "description": "Triggered when a user places their very first order on their birthday. The challenge service independently verifies the birthday by enriching from AUTH_SERVICE.",
    "fixed_conditions": [
      {
        "field": "is_birthday",
        "operator": "EQUALS",
        "value": "true",
        "data_type": "BOOLEAN"
      },
      {
        "field": "order_count",
        "operator": "EQUALS",
        "value": "1",
        "data_type": "INTEGER"
      }
    ],
    "condition_schema": [
      {
        "field": "order_total",
        "label": "Order Total",
        "data_type": "DECIMAL",
        "operators": [
          "GREATER_THAN",
          "GREATER_THAN_OR_EQUAL",
          "EQUALS"
        ],
        "required": false
      }
    ],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_DISCOUNT"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_DISCOUNT": {
        "fields": [
          {
            "field": "discount_id",
            "label": "Pre-configured Discount ID",
            "data_type": "UUID",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "order_id": {
        "type": "STRING",
        "required": true
      },
      "user_id": {
        "type": "STRING",
        "required": true
      },
      "store_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [
      {
        "source": "AUTH_SERVICE",
        "endpoint": "/v1.0/auth/{merchant_id}/users/{user_id}/profile",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "user_id": "$.user_id"
        },
        "output_mapping": {
          "is_birthday": "$.is_birthday"
        }
      },
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/orders/{order_id}",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "order_id": "$.payload.order_id"
        },
        "output_mapping": {
          "order_total": "$.total_amount"
        }
      },
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/users/{user_id}/order-count",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "user_id": "$.user_id"
        },
        "output_mapping": {
          "order_count": "$.order_count"
        }
      }
    ],
    "store_scope": "STORE_LEVEL"
  },
  {
    "id": "evt-tmpl-009",
    "event_type": "E_WALLET_SETUP",
    "name": "Setup E-Wallet and get rewarded",
    "description": "Triggered when a user completes setting up their e-wallet.",
    "condition_schema": [],
    "supported_reward_types": [
      "ADD_POINTS"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "user_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [],
    "store_scope": "MERCHANT_ONLY"
  },
  {
    "id": "evt-tmpl-010",
    "event_type": "POST_REGISTRATION_MILESTONE",
    "name": "Post-Registration Milestone",
    "description": "Triggered when a user places an order. Evaluates whether the user has reached a spending or order count milestone within a configurable number of days after registration. Supports conditions like: placed N orders OR spent $Z within Y days of signup.",
    "condition_schema": [
      {
        "field": "number_of_days_after_registration",
        "label": "Days Since Registration",
        "data_type": "INTEGER",
        "operators": [
          "LESS_THAN_OR_EQUAL",
          "LESS_THAN",
          "GREATER_THAN_OR_EQUAL",
          "EQUALS"
        ],
        "required": true
      },
      {
        "field": "total_amount_spent_during_the_period",
        "label": "Total Amount Spent During Period",
        "data_type": "DECIMAL",
        "operators": [
          "GREATER_THAN",
          "GREATER_THAN_OR_EQUAL",
          "LESS_THAN",
          "EQUALS"
        ],
        "required": false
      },
      {
        "field": "total_number_of_orders_placed_during_the_period",
        "label": "Total Orders Placed During Period",
        "data_type": "INTEGER",
        "operators": [
          "GREATER_THAN",
          "GREATER_THAN_OR_EQUAL",
          "EQUALS"
        ],
        "required": false
      }
    ],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_DISCOUNT",
      "ADD_POINTS_MULTIPLIED"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_DISCOUNT": {
        "fields": [
          {
            "field": "discount_id",
            "label": "Pre-configured Discount ID",
            "data_type": "UUID",
            "required": true
          }
        ]
      },
      "ADD_POINTS_MULTIPLIED": {
        "fields": [
          {
            "field": "multiplier",
            "label": "Points Multiplier",
            "data_type": "DECIMAL",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "order_id": {
        "type": "STRING",
        "required": true
      },
      "user_id": {
        "type": "STRING",
        "required": true
      },
      "store_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [
      {
        "source": "AUTH_SERVICE",
        "endpoint": "/v1.0/auth/{merchant_id}/users/{user_id}/profile",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "user_id": "$.user_id"
        },
        "output_mapping": {
          "number_of_days_after_registration": "$.days_since_registration"
        }
      },
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/users/{user_id}/period-stats",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "user_id": "$.user_id"
        },
        "query_params": {
          "since_days": "$.payload.period_days"
        },
        "output_mapping": {
          "total_amount_spent_during_the_period": "$.total_amount_spent",
          "total_number_of_orders_placed_during_the_period": "$.total_orders_placed"
        }
      },
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/orders/{order_id}",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "order_id": "$.payload.order_id"
        },
        "output_mapping": {
          "order_net_total": "$.net_total"
        }
      }
    ],
    "store_scope": "STORE_LEVEL"
  },
  {
    "id": "evt-tmpl-011",
    "event_type": "HAPPY_HOUR",
    "name": "Happy Hour",
    "description": "Reward customers who place an order during a recurring day and time window, in the store's local time. Discounts apply to the current cart; points are added when the order is completed.",
    "condition_schema": [
      {
        "field": "sub_total",
        "label": "Subtotal",
        "data_type": "DECIMAL",
        "operators": [
          "GREATER_THAN",
          "LESS_THAN",
          "EQUALS",
          "GREATER_THAN_OR_EQUAL",
          "LESS_THAN_OR_EQUAL"
        ],
        "required": false
      },
      {
        "field": "order_day_of_week",
        "label": "Day of week",
        "data_type": "STRING",
        "operators": [
          "IN"
        ],
        "options": [
          "MONDAY",
          "TUESDAY",
          "WEDNESDAY",
          "THURSDAY",
          "FRIDAY",
          "SATURDAY",
          "SUNDAY"
        ],
        "required": true
      },
      {
        "field": "order_local_time",
        "label": "Happy hour",
        "data_type": "TIME",
        "operators": [
          "BETWEEN"
        ],
        "required": true
      }
    ],
    "supported_reward_types": [
      "ADD_POINTS",
      "ADD_DISCOUNT",
      "ADD_POINTS_MULTIPLIED"
    ],
    "reward_config": {
      "ADD_POINTS": {
        "execution_phase": "ORDER_COMPLETION",
        "fields": [
          {
            "field": "points_value",
            "label": "Points",
            "data_type": "INTEGER",
            "required": true
          }
        ]
      },
      "ADD_DISCOUNT": {
        "execution_phase": "CART",
        "fields": [
          {
            "field": "discount_id",
            "label": "Pre-configured Discount ID",
            "data_type": "UUID",
            "required": true
          }
        ]
      },
      "ADD_POINTS_MULTIPLIED": {
        "execution_phase": "ORDER_COMPLETION",
        "fields": [
          {
            "field": "multiplier",
            "label": "Points Multiplier",
            "data_type": "DECIMAL",
            "required": true
          }
        ]
      }
    },
    "payload_schema": {
      "order_id": {
        "type": "STRING",
        "required": true
      },
      "user_id": {
        "type": "STRING",
        "required": true
      },
      "store_id": {
        "type": "STRING",
        "required": true
      }
    },
    "data_enrichment": [
      {
        "source": "ORDER_SERVICE",
        "endpoint": "/v1.0/orders/{merchant_id}/orders/{order_id}",
        "input_mapping": {
          "merchant_id": "$.merchant_id",
          "ordeorder_idr_id": "$.payload.order_id"
        },
        "output_mapping": {
          "sub_total": "$.sub_total",
          "order_net_total": "$.net_total",
          "placed_at": "$.placed_at",
          "order_loyalty_points": "$.order_loyalty_points",
          "applied_challenge_definition_ids": "$.applied_challenge_definition_ids",
          "item_count": "$.item_count",
          "product_id": "$.items[*].product_id",
          "brand_id": "$.items[*].brand_id",
          "category_id": "$.items[*].category_id",
          "items": "$.items"
        }
      }
    ],
    "derived_fields": {
      "order_day_of_week": {
        "from": "placed_at",
        "function": "LOCAL_DAY_OF_WEEK"
      },
      "order_local_time": {
        "from": "placed_at",
        "function": "LOCAL_TIME"
      }
    },
    "store_scope": "STORE_LEVEL"
  }
];

export default templates;
