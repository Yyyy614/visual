window.flowExamples = [
  {
    "id": "celadon",
    "key": "celadon",
    "model": "Krea-2",
    "label": "青瓷香氛",
    "title": "雨过天青",
    "ref": "",
    "description": "让光线从左上方穿过莲瓣与瓶身。青釉瓶盖保留不透明的质感，玻璃边缘和水中的倒影则用两条亮线连起来。",
    "steps": [
      [
        10,
        "加载风格",
        "采用极光旧梦 1.1，权重 0.87。"
      ],
      [
        4,
        "安排静物",
        "把青瓷瓶放在画面右侧，水面和白莲延伸至左侧留白。"
      ],
      [
        7,
        "控制采样",
        "固定种子 61429403，以 Euler 采样 10 步。"
      ],
      [
        8,
        "检查高光",
        "沿瓶肩、金属圈和倒影检查不同材质的边界。"
      ]
    ],
    "info": [
      [
        "画幅",
        "1536 × 896"
      ],
      [
        "采样步数",
        10
      ],
      [
        "采样器",
        "euler"
      ],
      [
        "CFG",
        1
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "CLIPLoader",
        "params": {
          "type": "krea2"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 3,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 3,
        "y": 4
      },
      {
        "index": 4,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 1,
        "y": 1
      },
      {
        "index": 5,
        "kind": "ConditioningZeroOut",
        "params": {},
        "inputs": [
          [
            4,
            0,
            "conditioning"
          ]
        ],
        "x": 2,
        "y": 2
      },
      {
        "index": 6,
        "kind": "EmptyLatentImage",
        "params": {
          "width": 1536,
          "height": 896,
          "batch_size": 1
        },
        "inputs": [],
        "x": 2,
        "y": 3
      },
      {
        "index": 7,
        "kind": "KSampler",
        "params": {
          "seed": 61429403,
          "steps": 10,
          "cfg": 1,
          "sampler_name": "euler",
          "scheduler": "simple",
          "denoise": 1
        },
        "inputs": [
          [
            10,
            0,
            "model"
          ],
          [
            4,
            0,
            "positive"
          ],
          [
            5,
            0,
            "negative"
          ],
          [
            6,
            0,
            "latent_image"
          ]
        ],
        "x": 3,
        "y": 1
      },
      {
        "index": 8,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            7,
            0,
            "samples"
          ],
          [
            3,
            0,
            "vae"
          ]
        ],
        "x": 4,
        "y": 1
      },
      {
        "index": 9,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            8,
            0,
            "images"
          ]
        ],
        "x": 5,
        "y": 1
      },
      {
        "index": 10,
        "kind": "LoraLoaderModelOnly",
        "params": {
          "strength_model": 0.87
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ]
        ],
        "x": 1,
        "y": 0
      }
    ]
  },
  {
    "id": "bamboo",
    "key": "leap",
    "model": "Z-Image",
    "label": "武侠动作",
    "title": "竹间行",
    "ref": "",
    "description": "选择人物跃过溪流、即将落在另一块岩石上的瞬间。白色衣摆划过暗竹林，前景竹竿与水花强调纵深。",
    "steps": [
      [
        10,
        "加载自训模型",
        "古风 LoRA 权重 0.78，保留自然环境中的肤色和布料细节。"
      ],
      [
        4,
        "设计动作",
        "用侧面全景描述抬膝、摆臂与脚下的落点。"
      ],
      [
        11,
        "设置偏移",
        "使用 AuraFlow 采样配置，偏移值为 3。"
      ],
      [
        7,
        "生成对照",
        "固定种子 61431729，采样 8 步，再与基础模型对照。"
      ]
    ],
    "info": [
      [
        "画幅",
        "1376 × 832"
      ],
      [
        "采样步数",
        8
      ],
      [
        "采样器",
        "res_multistep"
      ],
      [
        "CFG",
        1
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "CLIPLoader",
        "params": {
          "type": "lumina2"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 3,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 3,
        "y": 4
      },
      {
        "index": 4,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 1,
        "y": 1
      },
      {
        "index": 5,
        "kind": "ConditioningZeroOut",
        "params": {},
        "inputs": [
          [
            4,
            0,
            "conditioning"
          ]
        ],
        "x": 2,
        "y": 2
      },
      {
        "index": 6,
        "kind": "EmptySD3LatentImage",
        "params": {
          "width": 1376,
          "height": 832,
          "batch_size": 1
        },
        "inputs": [],
        "x": 2,
        "y": 3
      },
      {
        "index": 7,
        "kind": "KSampler",
        "params": {
          "seed": 61431729,
          "steps": 8,
          "cfg": 1,
          "sampler_name": "res_multistep",
          "scheduler": "simple",
          "denoise": 1
        },
        "inputs": [
          [
            11,
            0,
            "model"
          ],
          [
            4,
            0,
            "positive"
          ],
          [
            5,
            0,
            "negative"
          ],
          [
            6,
            0,
            "latent_image"
          ]
        ],
        "x": 3,
        "y": 1
      },
      {
        "index": 8,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            7,
            0,
            "samples"
          ],
          [
            3,
            0,
            "vae"
          ]
        ],
        "x": 4,
        "y": 1
      },
      {
        "index": 9,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            8,
            0,
            "images"
          ]
        ],
        "x": 5,
        "y": 1
      },
      {
        "index": 10,
        "kind": "LoraLoaderModelOnly",
        "params": {
          "strength_model": 0.78
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ]
        ],
        "x": 1,
        "y": 0
      },
      {
        "index": 11,
        "kind": "ModelSamplingAuraFlow",
        "params": {
          "shift": 3
        },
        "inputs": [
          [
            10,
            0,
            "model"
          ]
        ],
        "x": 2,
        "y": 0
      }
    ]
  },
  {
    "id": "silk",
    "key": "spin",
    "model": "MOSS-Image",
    "label": "水袖舞台",
    "title": "水袖",
    "ref": "",
    "description": "在深色舞台上俯拍旋转的舞者。青色裙摆勾出整圆，白袖循着双臂的轨迹在头顶留下一处开口。",
    "steps": [
      [
        10,
        "加载人像风格",
        "自训古风 LoRA 权重为 0.83。"
      ],
      [
        4,
        "设定视角",
        "从正上方看向舞者，让裙摆和袖口同时进入画面。"
      ],
      [
        7,
        "控制采样",
        "固定种子 61431752，使用 er_sde 采样 22 步。"
      ],
      [
        8,
        "核对姿势",
        "从肩线追踪双臂到袖口，检查白绸与裙摆的遮挡关系。"
      ]
    ],
    "info": [
      [
        "画幅",
        "896 × 1152"
      ],
      [
        "采样步数",
        22
      ],
      [
        "采样器",
        "er_sde"
      ],
      [
        "CFG",
        2.5
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "CLIPLoader",
        "params": {
          "type": "moss_image"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 3,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 3,
        "y": 4
      },
      {
        "index": 4,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 1,
        "y": 1
      },
      {
        "index": 5,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 2,
        "y": 2
      },
      {
        "index": 6,
        "kind": "EmptyFlux2LatentImage",
        "params": {
          "width": 896,
          "height": 1152,
          "batch_size": 1
        },
        "inputs": [],
        "x": 2,
        "y": 3
      },
      {
        "index": 7,
        "kind": "KSampler",
        "params": {
          "seed": 61431752,
          "steps": 22,
          "cfg": 2.5,
          "sampler_name": "er_sde",
          "scheduler": "simple",
          "denoise": 1
        },
        "inputs": [
          [
            10,
            0,
            "model"
          ],
          [
            4,
            0,
            "positive"
          ],
          [
            5,
            0,
            "negative"
          ],
          [
            6,
            0,
            "latent_image"
          ]
        ],
        "x": 3,
        "y": 1
      },
      {
        "index": 8,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            7,
            0,
            "samples"
          ],
          [
            3,
            0,
            "vae"
          ]
        ],
        "x": 4,
        "y": 1
      },
      {
        "index": 9,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            8,
            0,
            "images"
          ]
        ],
        "x": 5,
        "y": 1
      },
      {
        "index": 10,
        "kind": "LoraLoaderModelOnly",
        "params": {
          "strength_model": 0.83
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ]
        ],
        "x": 1,
        "y": 0
      }
    ]
  },
  {
    "id": "bird",
    "key": "r03_cedar",
    "model": "Krea-2",
    "label": "参考图迁移",
    "title": "发条鸟",
    "ref": "p03_smoke",
    "description": "保留香水广告的琥珀色侧光和深棕背景，让齿轮、羽片和鸟喙取代玻璃瓶。两张图的主体不同，光线从同一侧照入。",
    "steps": [
      [
        6,
        "读取参考图",
        "选取《霜降 · 焦木》的暗底和暖光。"
      ],
      [
        7,
        "重写主体",
        "用文字指定发条鸟、金属机芯和展开的羽片。"
      ],
      [
        15,
        "生成方形构图",
        "将参考图特征与独立噪声送入采样器。"
      ],
      [
        16,
        "检查材质",
        "放大翼根，区分黄铜机芯和半透明羽片。"
      ]
    ],
    "info": [
      [
        "画幅",
        "1024 × 1024"
      ],
      [
        "采样步数",
        8
      ],
      [
        "采样器",
        "euler"
      ],
      [
        "CFG",
        1
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "LoraLoaderModelOnly",
        "params": {
          "strength_model": 1
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ]
        ],
        "x": 1,
        "y": 0
      },
      {
        "index": 3,
        "kind": "ModelSamplingFlux",
        "params": {
          "max_shift": 1.15,
          "base_shift": 0.5,
          "width": 1024,
          "height": 1024
        },
        "inputs": [
          [
            2,
            0,
            "model"
          ]
        ],
        "x": 2,
        "y": 0
      },
      {
        "index": 4,
        "kind": "CLIPLoader",
        "params": {
          "type": "krea2"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 5,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 4
      },
      {
        "index": 6,
        "kind": "LoadImage",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 2
      },
      {
        "index": 7,
        "kind": "TextEncodeQwenImageEditPlus",
        "params": {},
        "inputs": [
          [
            4,
            0,
            "clip"
          ],
          [
            5,
            0,
            "vae"
          ],
          [
            6,
            0,
            "image1"
          ]
        ],
        "x": 1,
        "y": 2
      },
      {
        "index": 8,
        "kind": "FluxKontextMultiReferenceLatentMethod",
        "params": {
          "reference_latents_method": "index_timestep_zero"
        },
        "inputs": [
          [
            7,
            0,
            "conditioning"
          ]
        ],
        "x": 2,
        "y": 2
      },
      {
        "index": 9,
        "kind": "ConditioningZeroOut",
        "params": {},
        "inputs": [
          [
            8,
            0,
            "conditioning"
          ]
        ],
        "x": 3,
        "y": 3
      },
      {
        "index": 10,
        "kind": "EmptyLatentImage",
        "params": {
          "width": 1024,
          "height": 1024,
          "batch_size": 1
        },
        "inputs": [],
        "x": 4,
        "y": 5
      },
      {
        "index": 11,
        "kind": "RandomNoise",
        "params": {
          "noise_seed": 614722
        },
        "inputs": [],
        "x": 4,
        "y": 0
      },
      {
        "index": 12,
        "kind": "KSamplerSelect",
        "params": {
          "sampler_name": "euler"
        },
        "inputs": [],
        "x": 4,
        "y": 3
      },
      {
        "index": 13,
        "kind": "BasicScheduler",
        "params": {
          "scheduler": "simple",
          "steps": 8,
          "denoise": 1
        },
        "inputs": [
          [
            3,
            0,
            "model"
          ]
        ],
        "x": 4,
        "y": 1
      },
      {
        "index": 14,
        "kind": "CFGGuider",
        "params": {
          "cfg": 1
        },
        "inputs": [
          [
            3,
            0,
            "model"
          ],
          [
            8,
            0,
            "positive"
          ],
          [
            9,
            0,
            "negative"
          ]
        ],
        "x": 4,
        "y": 2
      },
      {
        "index": 15,
        "kind": "SamplerCustomAdvanced",
        "params": {},
        "inputs": [
          [
            11,
            0,
            "noise"
          ],
          [
            14,
            0,
            "guider"
          ],
          [
            12,
            0,
            "sampler"
          ],
          [
            13,
            0,
            "sigmas"
          ],
          [
            10,
            0,
            "latent_image"
          ]
        ],
        "x": 5,
        "y": 2
      },
      {
        "index": 16,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            15,
            0,
            "samples"
          ],
          [
            5,
            0,
            "vae"
          ]
        ],
        "x": 6,
        "y": 2
      },
      {
        "index": 17,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            16,
            0,
            "images"
          ]
        ],
        "x": 7,
        "y": 2
      }
    ]
  },
  {
    "id": "tide",
    "key": "h24_train",
    "model": "Krea-2",
    "label": "自训厚涂",
    "title": "潮汐列车",
    "ref": "",
    "description": "把列车压在海平线附近，浪壁围出一个能看到灯塔的窗口。控制笔触强度，让海面有厚涂质感，车窗仍能读出节奏。",
    "steps": [
      [
        10,
        "加载厚涂风格",
        "使用自训模型，权重 0.76。"
      ],
      [
        4,
        "限定构图",
        "用弧形海浪包围列车，保留一条清晰的水平线。"
      ],
      [
        7,
        "采样",
        "固定随机种子，按 8 步完成这一版。"
      ],
      [
        8,
        "检查画面",
        "核对车厢的连续性和远处灯塔的轮廓。"
      ]
    ],
    "info": [
      [
        "画幅",
        "1280 × 768"
      ],
      [
        "采样步数",
        8
      ],
      [
        "采样器",
        "euler"
      ],
      [
        "CFG",
        1
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "CLIPLoader",
        "params": {
          "type": "krea2"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 3,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 3,
        "y": 4
      },
      {
        "index": 4,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 1,
        "y": 1
      },
      {
        "index": 5,
        "kind": "ConditioningZeroOut",
        "params": {},
        "inputs": [
          [
            4,
            0,
            "conditioning"
          ]
        ],
        "x": 2,
        "y": 2
      },
      {
        "index": 6,
        "kind": "EmptyLatentImage",
        "params": {
          "width": 1280,
          "height": 768,
          "batch_size": 1
        },
        "inputs": [],
        "x": 2,
        "y": 3
      },
      {
        "index": 7,
        "kind": "KSampler",
        "params": {
          "seed": 614271854,
          "steps": 8,
          "cfg": 1,
          "sampler_name": "euler",
          "scheduler": "simple",
          "denoise": 1
        },
        "inputs": [
          [
            10,
            0,
            "model"
          ],
          [
            4,
            0,
            "positive"
          ],
          [
            5,
            0,
            "negative"
          ],
          [
            6,
            0,
            "latent_image"
          ]
        ],
        "x": 3,
        "y": 1
      },
      {
        "index": 8,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            7,
            0,
            "samples"
          ],
          [
            3,
            0,
            "vae"
          ]
        ],
        "x": 4,
        "y": 1
      },
      {
        "index": 9,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            8,
            0,
            "images"
          ]
        ],
        "x": 5,
        "y": 1
      },
      {
        "index": 10,
        "kind": "LoraLoaderModelOnly",
        "params": {
          "strength_model": 0.76
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ]
        ],
        "x": 1,
        "y": 0
      }
    ]
  },
  {
    "id": "veil",
    "key": "m14_veil",
    "model": "MOSS-Image",
    "label": "古风人像",
    "title": "金箔与绛纱",
    "ref": "",
    "description": "半透明红纱将人物和前景分开。用小面积金色高光勾出头饰，保持眼神清晰，避免细节集中在同一区域。",
    "steps": [
      [
        10,
        "加载人像风格",
        "使用自训古风 LoRA，权重 0.85。"
      ],
      [
        4,
        "安排遮挡",
        "把可见的眼睛和垂坠的金饰设为构图重点。"
      ],
      [
        7,
        "人像采样",
        "以 er_sde 采样 22 步，CFG 为 2.5。"
      ],
      [
        8,
        "检查轮廓",
        "观察睫毛、金饰和红纱边缘能否分开。"
      ]
    ],
    "info": [
      [
        "画幅",
        "864 × 1152"
      ],
      [
        "采样步数",
        22
      ],
      [
        "采样器",
        "er_sde"
      ],
      [
        "CFG",
        2.5
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "CLIPLoader",
        "params": {
          "type": "moss_image"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 3,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 3,
        "y": 4
      },
      {
        "index": 4,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 1,
        "y": 1
      },
      {
        "index": 5,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 2,
        "y": 2
      },
      {
        "index": 6,
        "kind": "EmptyFlux2LatentImage",
        "params": {
          "width": 864,
          "height": 1152,
          "batch_size": 1
        },
        "inputs": [],
        "x": 2,
        "y": 3
      },
      {
        "index": 7,
        "kind": "KSampler",
        "params": {
          "seed": 614271484,
          "steps": 22,
          "cfg": 2.5,
          "sampler_name": "er_sde",
          "scheduler": "simple",
          "denoise": 1
        },
        "inputs": [
          [
            10,
            0,
            "model"
          ],
          [
            4,
            0,
            "positive"
          ],
          [
            5,
            0,
            "negative"
          ],
          [
            6,
            0,
            "latent_image"
          ]
        ],
        "x": 3,
        "y": 1
      },
      {
        "index": 8,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            7,
            0,
            "samples"
          ],
          [
            3,
            0,
            "vae"
          ]
        ],
        "x": 4,
        "y": 1
      },
      {
        "index": 9,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            8,
            0,
            "images"
          ]
        ],
        "x": 5,
        "y": 1
      },
      {
        "index": 10,
        "kind": "LoraLoaderModelOnly",
        "params": {
          "strength_model": 0.85
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ]
        ],
        "x": 1,
        "y": 0
      }
    ]
  },
  {
    "id": "scent",
    "key": "p02_citrus",
    "model": "MiniMax H3",
    "label": "产品静物",
    "title": "手中四季",
    "ref": "",
    "description": "在四个季节里沿用圆瓶和短瓶颈。夏季版本把青柚切面放到玻璃后面，用投影连接前景的果皮和瓶身。",
    "steps": [
      [
        1,
        "加载模型",
        "用同一模型绘制四个季节的产品图。"
      ],
      [
        4,
        "设置产品条件",
        "将透明圆瓶、青柚切面和硬光投影放入竖幅。"
      ],
      [
        6,
        "采样",
        "以 6 步生成这一版夏季主图。"
      ],
      [
        7,
        "检查结构",
        "检查瓶底接触面与果肉透过玻璃后的形状。"
      ]
    ],
    "info": [
      [
        "画幅",
        "1248 × 1632"
      ],
      [
        "采样步数",
        6
      ],
      [
        "采样器",
        "euler"
      ],
      [
        "CFG",
        1
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "CLIPLoader",
        "params": {
          "type": "minimax"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 3,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 2,
        "y": 3
      },
      {
        "index": 4,
        "kind": "MiniMaxH3ImageConditioning",
        "params": {
          "width": 1248,
          "height": 1632
        },
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 1,
        "y": 1
      },
      {
        "index": 5,
        "kind": "ConditioningZeroOut",
        "params": {},
        "inputs": [
          [
            4,
            0,
            "conditioning"
          ]
        ],
        "x": 2,
        "y": 2
      },
      {
        "index": 6,
        "kind": "KSampler",
        "params": {
          "seed": 12762365,
          "steps": 6,
          "cfg": 1,
          "sampler_name": "euler",
          "scheduler": "simple",
          "denoise": 1
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ],
          [
            4,
            0,
            "positive"
          ],
          [
            5,
            0,
            "negative"
          ],
          [
            4,
            1,
            "latent_image"
          ]
        ],
        "x": 3,
        "y": 1
      },
      {
        "index": 7,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            6,
            0,
            "samples"
          ],
          [
            3,
            0,
            "vae"
          ]
        ],
        "x": 4,
        "y": 1
      },
      {
        "index": 8,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            7,
            0,
            "images"
          ]
        ],
        "x": 5,
        "y": 1
      }
    ]
  },
  {
    "id": "stage",
    "key": "a05_orbit",
    "model": "Krea-2",
    "label": "舞台概念",
    "title": "月蚀剧场",
    "ref": "",
    "description": "从观众席正中看向舞台。月轮规定视觉重心，镜面地台接住光，阶梯上的人物给出尺度。",
    "steps": [
      [
        10,
        "引入风格",
        "加载 AURORAL 1.1，权重 0.93。"
      ],
      [
        4,
        "确定空间",
        "指定巨大的暗月、螺旋阶梯和两侧幕布。"
      ],
      [
        7,
        "生成横幅",
        "固定种子，使用宽幅画面建立左右平衡。"
      ],
      [
        8,
        "检查明暗",
        "确认人物剪影能从深色月面和灯光中分离。"
      ]
    ],
    "info": [
      [
        "画幅",
        "1344 × 768"
      ],
      [
        "采样步数",
        8
      ],
      [
        "采样器",
        "euler"
      ],
      [
        "CFG",
        1
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "CLIPLoader",
        "params": {
          "type": "krea2"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 3,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 3,
        "y": 4
      },
      {
        "index": 4,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 1,
        "y": 1
      },
      {
        "index": 5,
        "kind": "ConditioningZeroOut",
        "params": {},
        "inputs": [
          [
            4,
            0,
            "conditioning"
          ]
        ],
        "x": 2,
        "y": 2
      },
      {
        "index": 6,
        "kind": "EmptyLatentImage",
        "params": {
          "width": 1344,
          "height": 768,
          "batch_size": 1
        },
        "inputs": [],
        "x": 2,
        "y": 3
      },
      {
        "index": 7,
        "kind": "KSampler",
        "params": {
          "seed": 12761954,
          "steps": 8,
          "cfg": 1,
          "sampler_name": "euler",
          "scheduler": "simple",
          "denoise": 1
        },
        "inputs": [
          [
            10,
            0,
            "model"
          ],
          [
            4,
            0,
            "positive"
          ],
          [
            5,
            0,
            "negative"
          ],
          [
            6,
            0,
            "latent_image"
          ]
        ],
        "x": 3,
        "y": 1
      },
      {
        "index": 8,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            7,
            0,
            "samples"
          ],
          [
            3,
            0,
            "vae"
          ]
        ],
        "x": 4,
        "y": 1
      },
      {
        "index": 9,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            8,
            0,
            "images"
          ]
        ],
        "x": 5,
        "y": 1
      },
      {
        "index": 10,
        "kind": "LoraLoaderModelOnly",
        "params": {
          "strength_model": 0.93
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ]
        ],
        "x": 1,
        "y": 0
      }
    ]
  },
  {
    "id": "court",
    "key": "s02_court",
    "model": "FLUX.2 Klein",
    "label": "空间光影",
    "title": "听雨天井",
    "ref": "",
    "description": "让屋顶和地面的两个圆互相呼应。天光沿雨线落到水面，木凳提供尺度，竖幅保留了人在室内抬头看的高度感。",
    "steps": [
      [
        6,
        "确定画幅",
        "用竖幅容纳圆形天窗、水庭与坐凳。"
      ],
      [
        4,
        "描述材质",
        "以混凝土、雨水和木材建立冷暖差。"
      ],
      [
        11,
        "组合采样",
        "接入独立噪声、步长调度和引导条件。"
      ],
      [
        12,
        "核对空间",
        "检查天窗投影、水面反射和墙体转角。"
      ]
    ],
    "info": [
      [
        "画幅",
        "1024 × 1344"
      ],
      [
        "采样步数",
        4
      ],
      [
        "采样器",
        "euler"
      ],
      [
        "CFG",
        1
      ]
    ],
    "nodes": [
      {
        "index": 1,
        "kind": "UNETLoader",
        "params": {},
        "inputs": [],
        "x": 0,
        "y": 0
      },
      {
        "index": 2,
        "kind": "CLIPLoader",
        "params": {
          "type": "flux2"
        },
        "inputs": [],
        "x": 0,
        "y": 1
      },
      {
        "index": 3,
        "kind": "VAELoader",
        "params": {},
        "inputs": [],
        "x": 3,
        "y": 5
      },
      {
        "index": 4,
        "kind": "CLIPTextEncode",
        "params": {},
        "inputs": [
          [
            2,
            0,
            "clip"
          ]
        ],
        "x": 1,
        "y": 1
      },
      {
        "index": 5,
        "kind": "ConditioningZeroOut",
        "params": {},
        "inputs": [
          [
            4,
            0,
            "conditioning"
          ]
        ],
        "x": 1,
        "y": 2
      },
      {
        "index": 6,
        "kind": "EmptyFlux2LatentImage",
        "params": {
          "width": 1024,
          "height": 1344,
          "batch_size": 1
        },
        "inputs": [],
        "x": 2,
        "y": 4
      },
      {
        "index": 7,
        "kind": "RandomNoise",
        "params": {
          "noise_seed": 12762913
        },
        "inputs": [],
        "x": 2,
        "y": 0
      },
      {
        "index": 8,
        "kind": "KSamplerSelect",
        "params": {
          "sampler_name": "euler"
        },
        "inputs": [],
        "x": 2,
        "y": 2
      },
      {
        "index": 9,
        "kind": "Flux2Scheduler",
        "params": {
          "steps": 4,
          "width": 1024,
          "height": 1344
        },
        "inputs": [],
        "x": 2,
        "y": 3
      },
      {
        "index": 10,
        "kind": "CFGGuider",
        "params": {
          "cfg": 1
        },
        "inputs": [
          [
            1,
            0,
            "model"
          ],
          [
            4,
            0,
            "positive"
          ],
          [
            5,
            0,
            "negative"
          ]
        ],
        "x": 2,
        "y": 1
      },
      {
        "index": 11,
        "kind": "SamplerCustomAdvanced",
        "params": {},
        "inputs": [
          [
            7,
            0,
            "noise"
          ],
          [
            10,
            0,
            "guider"
          ],
          [
            8,
            0,
            "sampler"
          ],
          [
            9,
            0,
            "sigmas"
          ],
          [
            6,
            0,
            "latent_image"
          ]
        ],
        "x": 3,
        "y": 2
      },
      {
        "index": 12,
        "kind": "VAEDecode",
        "params": {},
        "inputs": [
          [
            11,
            0,
            "samples"
          ],
          [
            3,
            0,
            "vae"
          ]
        ],
        "x": 4,
        "y": 2
      },
      {
        "index": 13,
        "kind": "SaveImage",
        "params": {},
        "inputs": [
          [
            12,
            0,
            "images"
          ]
        ],
        "x": 5,
        "y": 2
      }
    ]
  }
];
