/**
 * Internationalization for the WebUI
 * Translations derived from the nightfall-ai-arena CLI game
 */

export type Locale = "en" | "zh-TW";

export interface UITranslations {
  // App
  appTitle: string;
  appSubtitle: string;
  appArena: string;

  // UI Controls
  ui: {
    collapsePanel: string;
    showSpeech: string;
    showAiMinds: string;
    edit: string;
    starting: string;
    settingsButton: string;
  };

  // Setup page
  setup: {
    title: string;
    subtitle: string;
    language: string;
    playerCount: string;
    playerCountHint: string;
    roleDistribution: string;
    roleDistributionHint: string;
    presets: string;
    customRoles: string;
    totalRoles: string;
    rolesMatch: string;
    rolesMismatch: string;
    discussionRounds: string;
    discussionRoundsHint: string;
    models: string;
    modelsHint: string;
    addModel: string;
    modelAssignment: string;
    random: string;
    roundRobin: string;
    teams: string;
    playerNames: string;
    playerNamesHint: string;
    startGame: string;
    configureApi: string;
    gameSettingsTitle: string;
    configureModelsHint: string;
    setupKeysHint: string;
    unavailableModels: string;
    personasCanRepeat: string;
  };

  // Game view
  game: {
    villageRoster: string;
    eventLog: string;
    agentMinds: string;
    godView: string;
    live: string;
    review: string;
    playerHistory: string;
    speaking: string;
    viewing: string;
    eliminated: string;
    stopGame: string;
    newGame: string;
    round: string;
    elapsedTime: string;
    model: string;
    faction: string;
    persona: string;
    temperament: string;
    status: string;
    alive: string;
    survivors: string;
    currentPhase: string;
    nowActive: string;
    processing: string;
    waiting: string;
  };

  // AgentMinds panel
  agentMinds: {
    internalReasoning: string;
    clickToViewHistory: string;
    clickToReviewDecisions: string;
    gameEnded: string;
    clickPlayerToReview: string;
    waitingForActivity: string;
    startGameToSee: string;
    othersListening: string;
    recentDecisions: string;
    noActivityYet: string;
    returnToLive: string;
    context: string;
    thinking: string;
    publicSpeech: string;
    reactingTo: string;
    noSpeechYet: string;
  };

  // LiveSpeech panel
  liveSpeech: {
    title: string;
    subtitle: string;
    noSpeechYet: string;
    currentSpeaker: string;
  };

  // Phases
  phases: {
    setup: string;
    sheriff_election: string;
    sheriff_speeches: string;
    sheriff_voting: string;
    night_start: string;
    thief_turn: string;
    cupid_turn: string;
    couple_reveal: string;
    seer_turn: string;
    werewolf_turn: string;
    witch_turn: string;
    night_resolve: string;
    day_start: string;
    discussion: string;
    voting: string;
    day_resolve: string;
    hunter_revenge: string;
    game_over: string;
  };

  // Roles
  roles: {
    werewolf: string;
    villager: string;
    seer: string;
    witch: string;
    hunter: string;
    cupid: string;
    thief: string;
    little_girl: string;
  };

  // Factions
  factions: {
    werewolf: string;
    villager: string;
  };

  // Decision types
  decisions: {
    werewolf_target: string;
    werewolf_discuss: string;
    seer_check: string;
    witch_save: string;
    witch_poison: string;
    hunter_revenge: string;
    discussion: string;
    vote: string;
    listen: string;
    cupid_select: string;
    thief_swap: string;
    little_girl_peek: string;
    sheriff_speech: string;
    sheriff_vote: string;
  };

  // Event types
  events: {
    speech: string;
    sheriffSpeech: string;
    vote: string;
    death: string;
    coupleDeath: string;
    listening: string;
    werewolfAttack: string;
    wolfPackDiscussion: string;
    seerInvestigation: string;
    witchAction: string;
    hunterRevenge: string;
    cupidSelection: string;
    coupleRevealed: string;
    thiefSwap: string;
    littleGirlPeek: string;
    peacefulNight: string;
    voteTied: string;
  };

  // Actions
  actions: {
    votedFor: string;
    abstained: string;
    targeted: string;
    investigated: string;
    saved: string;
    poisoned: string;
    shot: string;
    didNotShoot: string;
    linked: string;
    and: string;
    chose: string;
    keptRole: string;
    peeked: string;
    didNotPeek: string;
    caughtPeeking: string;
    sawWerewolves: string;
  };

  // Legend
  legend: {
    villagerTeam: string;
    werewolfTeam: string;
    eliminated: string;
  };

  // Settings
  settings: {
    title: string;
    apiConfiguration: string;
    keysStoredLocally: string;
    apiKeys: string;
    openaiKey: string;
    openaiKeyHint: string;
    ollamaUrl: string;
    ollamaUrlHint: string;
    securityNote: string;
    securityNoteText: string;
    clearAll: string;
    save: string;
    saved: string;
    saveConfiguration: string;
    cancel: string;
    done: string;
  };

  // Model Management
  modelManagement: {
    title: string;
    configuredModels: string;
    fetchModels: string;
    fetching: string;
    addCustomModel: string;
    modelId: string;
    displayName: string;
    add: string;
    noModelsConfigured: string;
    fetchError: string;
    fetchSuccess: string;
    enabledForGame: string;
    customModel: string;
    remove: string;
    provider: string;
    openaiModels: string;
    ollamaModels: string;
  };

  // Persona Management
  personaManagement: {
    title: string;
    subtitle: string;
    enabledPersonas: string;
    assignment: string;
    none: string;
    random: string;
    roundRobin: string;
    noneDesc: string;
    randomDesc: string;
    roundRobinDesc: string;
    enable: string;
    disable: string;
  };

  // Persona Labels (styleLabel translations)
  personaLabels: {
    analytical: string;
    aggressive: string;
    cautious: string;
    dramatic: string;
    strategic: string;
    friendly: string;
  };

  // Game Over
  gameOver: {
    title: string;
    werewolvesWin: string;
    villagersWin: string;
    viewResults: string;
  };

  // Common
  common: {
    loading: string;
    error: string;
    noPlayers: string;
    player: string;
    players: string;
  };

  // Narrator messages for LiveSpeech
  narrator: {
    narrator: string;
    system: string;
    enteringPhase: string;
    peacefulNight: string;
    deathsLastNight: string;
    eliminatedByVote: string;
    voteInconclusive: string;
    votedFor: string;
    abstained: string;
    witchSaved: string;
    witchPoisoned: string;
    witchNoAction: string;
    seerResult: string;
    werewolvesTargeted: string;
    hunterShot: string;
    hunterNoShot: string;
    hunter: string;
    coupleLinked: string;
    loversDiscover: string;
    diesOfHeartbreak: string;
    thiefBecame: string;
    thiefKeptRole: string;
    littleGirlCaught: string;
    littleGirlPeeked: string;
    littleGirlDidNotPeek: string;
    sheriffElected: string;
    werewolvesWin: string;
    villagersWin: string;
  };

  // Event Log UI
  eventLog: {
    title: string;
    waiting: string;
    events: string;
    // Event titles
    gameStarted: string;
    phaseChange: string;
    death: string;
    discussion: string;
    listening: string;
    vote: string;
    voteResult: string;
    seerVision: string;
    werewolfAttack: string;
    wolfPack: string;
    witchSave: string;
    witchPoison: string;
    witch: string;
    hunterRevenge: string;
    nightSummary: string;
    gameOver: string;
    system: string;
    cupidsChoice: string;
    loversMeet: string;
    heartbreak: string;
    thiefsChoice: string;
    littleGirlPeeks: string;
    littleGirlCaught: string;
    sheriffElected: string;
    campaignSpeech: string;
    unknownEvent: string;
    // Event messages
    playersJoined: string;
    wasDeathCause: string;
    isProcessing: string;
    listeningTo: string;
    votesFor: string;
    abstains: string;
    voteEliminated: string;
    voteInconclusive: string;
    investigated: string;
    werewolf: string;
    villagerFaction: string;
    werewolvesTarget: string;
    witchUsesAntidote: string;
    witchUsesAntidoteOn: string;
    witchUsesPoison: string;
    witchNoAction: string;
    hunterShoots: string;
    hunterNoShoot: string;
    nightPeaceful: string;
    nightClaimed: string;
    werewolvesWin: string;
    villagersWin: string;
    cupidLinks: string;
    loversDiscover: string;
    diesOfHeartbreak: string;
    thiefBecomes: string;
    thiefKeepsRole: string;
    peeksDuringWerewolf: string;
    decidesNotToPeek: string;
    caughtByWerewolves: string;
    electedSheriff: string;
    // Phase descriptions
    phaseDescriptions: {
      setup: string;
      night_start: string;
      werewolf_turn: string;
      seer_turn: string;
      witch_turn: string;
      night_resolve: string;
      day_start: string;
      discussion: string;
      voting: string;
      day_resolve: string;
      hunter_revenge: string;
      game_over: string;
      cupid_turn: string;
      couple_reveal: string;
      thief_turn: string;
      sheriff_election: string;
      sheriff_speeches: string;
      sheriff_voting: string;
    };
    // Death causes
    deathCauses: {
      werewolf_kill: string;
      witch_poison: string;
      hunter_shot: string;
      vote: string;
      couple_death: string;
      eliminated: string;
    };
  };
}

export const translations: Record<Locale, UITranslations> = {
  en: {
    appTitle: "AI Werewolves",
    appSubtitle: "Watch AI agents play Werewolf",
    appArena: "AI Arena",

    ui: {
      collapsePanel: "Collapse panel",
      showSpeech: "Show speech",
      showAiMinds: "Show AI minds",
      edit: "Edit",
      starting: "Starting...",
      settingsButton: "Settings",
    },

    setup: {
      title: "Game Setup",
      subtitle: "Configure your AI Werewolf game",
      language: "Language",
      playerCount: "Player Count",
      playerCountHint: "Recommended: 6-10 players",
      roleDistribution: "Role Distribution",
      roleDistributionHint: "Configure the roles for each player",
      presets: "Quick Presets",
      customRoles: "Custom Roles",
      totalRoles: "Total",
      rolesMatch: "Roles match player count",
      rolesMismatch: "roles, need",
      discussionRounds: "Discussion Rounds",
      discussionRoundsHint: "Rounds of discussion per day",
      models: "AI Models",
      modelsHint: "Select models to use",
      addModel: "Add Model",
      modelAssignment: "Model Assignment",
      random: "Random",
      roundRobin: "Round-robin",
      teams: "Teams",
      playerNames: "Player Names",
      playerNamesHint: "Names for each player",
      startGame: "Start Game",
      configureApi: "Configure API",
      gameSettingsTitle: "Game Settings",
      configureModelsHint: "Configure models in settings",
      setupKeysHint: "Configure API keys",
      unavailableModels:
        "A model is unavailable or its provider is unknown. Re-enable it or remove it and choose a model.",
      personasCanRepeat: "personas (can repeat)",
    },

    game: {
      villageRoster: "Village Roster",
      eventLog: "Event Log",
      agentMinds: "Agent Minds",
      godView: "OBSERVER",
      live: "LIVE",
      review: "REVIEW",
      playerHistory: "Player History",
      speaking: "SPEAKING",
      viewing: "VIEWING",
      eliminated: "ELIMINATED",
      stopGame: "Stop Game",
      newGame: "New Game",
      round: "Round",
      elapsedTime: "Elapsed",
      model: "Model",
      faction: "Faction",
      persona: "Persona",
      temperament: "Style",
      status: "Status",
      alive: "Alive",
      survivors: "Survivors",
      currentPhase: "Current Phase",
      nowActive: "Now Active",
      processing: "Processing...",
      waiting: "Waiting",
    },

    agentMinds: {
      internalReasoning: "Internal reasoning visible to you",
      clickToViewHistory: "Click any player to see their full history",
      clickToReviewDecisions: "Click any player to review their decisions",
      gameEnded: "Game ended",
      clickPlayerToReview: "Click any player card to review their history",
      waitingForActivity: "Waiting for agent activity...",
      startGameToSee: "Start a game to see agent reasoning",
      othersListening: "Others Listening",
      recentDecisions: "Recent Decisions",
      noActivityYet: "No activity recorded yet",
      returnToLive: "Return to live mode",
      context: "Context",
      thinking: "Internal Thinking",
      publicSpeech: "Public Speech",
      reactingTo: "Reacting to",
      noSpeechYet: "No speech yet",
    },

    liveSpeech: {
      title: "Live Speech",
      subtitle: "Current public discussions",
      noSpeechYet: "No speeches yet. Game will start soon...",
      currentSpeaker: "Currently Speaking",
    },

    phases: {
      setup: "Setup",
      sheriff_election: "Sheriff Election",
      sheriff_speeches: "Sheriff Speeches",
      sheriff_voting: "Sheriff Voting",
      night_start: "Night Falls",
      thief_turn: "Thief's Turn",
      cupid_turn: "Cupid's Turn",
      couple_reveal: "Couple Revealed",
      seer_turn: "Seer's Turn",
      werewolf_turn: "Werewolf's Turn",
      witch_turn: "Witch's Turn",
      night_resolve: "Night Resolution",
      day_start: "Day Breaks",
      discussion: "Discussion",
      voting: "Voting",
      day_resolve: "Day Resolution",
      hunter_revenge: "Hunter's Revenge",
      game_over: "Game Over",
    },

    roles: {
      werewolf: "Werewolf",
      villager: "Villager",
      seer: "Seer",
      witch: "Witch",
      hunter: "Hunter",
      cupid: "Cupid",
      thief: "Thief",
      little_girl: "Little Girl",
    },

    factions: {
      werewolf: "Werewolf",
      villager: "Villager",
    },

    decisions: {
      werewolf_target: "Choosing Target",
      werewolf_discuss: "Wolf Pack Discussion",
      seer_check: "Investigating",
      witch_save: "Consider Saving",
      witch_poison: "Consider Poisoning",
      hunter_revenge: "Taking Revenge",
      discussion: "Speaking",
      vote: "Voting",
      listen: "Listening",
      cupid_select: "Cupid Selection",
      thief_swap: "Thief Swap",
      little_girl_peek: "Peeking",
      sheriff_speech: "Campaign Speech",
      sheriff_vote: "Sheriff Vote",
    },

    events: {
      speech: "Speech",
      sheriffSpeech: "Sheriff Speech",
      vote: "Vote",
      death: "Death",
      coupleDeath: "Couple Death",
      listening: "Listening",
      werewolfAttack: "Werewolf Attack",
      wolfPackDiscussion: "Wolf Pack Discussion",
      seerInvestigation: "Seer Investigation",
      witchAction: "Witch Action",
      hunterRevenge: "Hunter Revenge",
      cupidSelection: "Cupid Selection",
      coupleRevealed: "Couple Revealed",
      thiefSwap: "Thief Swap",
      littleGirlPeek: "Little Girl Peek",
      peacefulNight: "Peaceful night - no deaths",
      voteTied: "Vote tied - no elimination",
    },

    actions: {
      votedFor: "Voted for",
      abstained: "Abstained",
      targeted: "Targeted",
      investigated: "Investigated",
      saved: "Saved",
      poisoned: "Poisoned",
      shot: "Shot",
      didNotShoot: "Did not shoot",
      linked: "Linked",
      and: "and",
      chose: "Chose",
      keptRole: "Kept original role",
      peeked: "Peeked",
      didNotPeek: "Did not peek",
      caughtPeeking: "Peeked and was caught!",
      sawWerewolves: "saw werewolves",
    },

    legend: {
      villagerTeam: "Villager Team",
      werewolfTeam: "Werewolf Team",
      eliminated: "Eliminated",
    },

    settings: {
      title: "Settings",
      apiConfiguration: "API Configuration",
      keysStoredLocally: "Your keys are stored locally in your browser",
      apiKeys: "API Keys",
      openaiKey: "OpenAI API Key",
      openaiKeyHint: "Required for GPT-4, GPT-4o, and o1 models",
      ollamaUrl: "Ollama Server",
      ollamaUrlHint: "The server uses its OLLAMA_BASE_URL setting for Ollama.",
      securityNote: "Security Note:",
      securityNoteText:
        "Your browser stores the OpenAI key and sends it to Nightfall during gameplay.",
      clearAll: "Clear All",
      save: "Save",
      saved: "Saved!",
      saveConfiguration: "Save Configuration",
      cancel: "Cancel",
      done: "Done",
    },

    modelManagement: {
      title: "Model Management",
      configuredModels: "Configured Models",
      fetchModels: "Fetch Models",
      fetching: "Fetching...",
      addCustomModel: "Add Custom Model",
      modelId: "Model ID",
      displayName: "Display Name",
      add: "Add",
      noModelsConfigured: "No models configured",
      fetchError: "Failed to fetch models",
      fetchSuccess: "Models fetched successfully",
      enabledForGame: "Enabled for game",
      customModel: "Custom",
      remove: "Remove",
      provider: "Provider",
      openaiModels: "OpenAI Models",
      ollamaModels: "Ollama Models",
    },

    personaManagement: {
      title: "AI Personas",
      subtitle: "Configure personality styles for AI agents",
      enabledPersonas: "Enabled Personas",
      assignment: "Persona Assignment",
      none: "None",
      random: "Random",
      roundRobin: "Round-robin",
      noneDesc: "No personality modifiers applied",
      randomDesc: "Randomly assign personas to players",
      roundRobinDesc: "Cycle through personas in order",
      enable: "Enable",
      disable: "Disable",
    },

    personaLabels: {
      analytical: "Analytical",
      aggressive: "Aggressive",
      cautious: "Cautious",
      dramatic: "Dramatic",
      strategic: "Strategic",
      friendly: "Friendly",
    },

    gameOver: {
      title: "Game Over",
      werewolvesWin: "Werewolves Win!",
      villagersWin: "Villagers Win!",
      viewResults: "View Results",
    },

    common: {
      loading: "Loading...",
      error: "Error",
      noPlayers: "No players yet",
      player: "Player",
      players: "Players",
    },

    narrator: {
      narrator: "Narrator",
      system: "System",
      enteringPhase: "Entering",
      peacefulNight: "It was a peaceful night. No one died",
      deathsLastNight: "died last night",
      eliminatedByVote: "was eliminated by vote",
      voteInconclusive: "The vote was inconclusive",
      votedFor: "voted for",
      abstained: "abstained",
      witchSaved: "The witch saved",
      witchPoisoned: "The witch poisoned",
      witchNoAction: "The witch chose not to use any potions",
      seerResult: "is a",
      werewolvesTargeted: "Werewolves targeted",
      hunterShot: "shot",
      hunterNoShot: "chose not to shoot",
      hunter: "Hunter",
      coupleLinked: "linked",
      loversDiscover: "discover they are in love",
      diesOfHeartbreak: "dies of heartbreak after losing",
      thiefBecame: "The thief became",
      thiefKeptRole: "The thief kept their original role",
      littleGirlCaught: "was caught peeking!",
      littleGirlPeeked: "peeked at the werewolves...",
      littleGirlDidNotPeek: "decided not to peek",
      sheriffElected: "was elected sheriff!",
      werewolvesWin: "Werewolves win!",
      villagersWin: "Villagers win!",
    },

    eventLog: {
      title: "Event Log",
      waiting: "Waiting for game events...",
      events: "events",
      // Event titles
      gameStarted: "Game Started",
      phaseChange: "Phase Change",
      death: "Death",
      discussion: "Discussion",
      listening: "Listening",
      vote: "Vote",
      voteResult: "Vote Result",
      seerVision: "Seer Vision",
      werewolfAttack: "Werewolf Attack",
      wolfPack: "Wolf Pack",
      witchSave: "Witch Save",
      witchPoison: "Witch Poison",
      witch: "Witch",
      hunterRevenge: "Hunter Revenge",
      nightSummary: "Night Summary",
      gameOver: "Game Over",
      system: "System",
      cupidsChoice: "Cupid's Choice",
      loversMeet: "Lovers Meet",
      heartbreak: "Heartbreak",
      thiefsChoice: "Thief's Choice",
      littleGirlPeeks: "Little Girl Peeks",
      littleGirlCaught: "Little Girl Caught!",
      sheriffElected: "Sheriff Elected",
      campaignSpeech: "Campaign Speech",
      unknownEvent: "Unknown Event",
      // Event messages
      playersJoined: "players have joined the village.",
      wasDeathCause: "was",
      isProcessing: "is processing the discussion...",
      listeningTo: "is listening to",
      votesFor: "votes for",
      abstains: "abstains",
      voteEliminated: "has been eliminated by vote.",
      voteInconclusive: "The vote was inconclusive. No one was eliminated.",
      investigated: "Investigated",
      werewolf: "Werewolf!",
      villagerFaction: "Villager",
      werewolvesTarget: "The werewolves target",
      witchUsesAntidote: "The witch uses the antidote.",
      witchUsesAntidoteOn: "The witch uses the antidote on",
      witchUsesPoison: "The witch uses poison on",
      witchNoAction: "The witch takes no action.",
      hunterShoots: "shoots",
      hunterNoShoot: "chooses not to shoot.",
      nightPeaceful: "The night was peaceful. No one died.",
      nightClaimed: "The night claimed",
      werewolvesWin: "Werewolves win!",
      villagersWin: "Villagers win!",
      cupidLinks: "links",
      loversDiscover: "discover they are in love.",
      diesOfHeartbreak: "dies of heartbreak after losing",
      thiefBecomes: "chooses to become a",
      thiefKeepsRole: "keeps their role.",
      peeksDuringWerewolf: "carefully peeks during the werewolf meeting.",
      decidesNotToPeek: "decides not to peek.",
      caughtByWerewolves: "was caught peeking by the werewolves!",
      electedSheriff: "has been elected as Sheriff!",
      // Phase descriptions
      phaseDescriptions: {
        setup: "Game Setup",
        night_start: "Night falls on the village...",
        werewolf_turn: "The werewolves awaken to hunt",
        seer_turn: "The seer peers into the darkness",
        witch_turn: "The witch prepares her potions",
        night_resolve: "The night comes to an end",
        day_start: "The sun rises over the village",
        discussion: "The villagers gather to discuss",
        voting: "Time to vote!",
        day_resolve: "The village has made its decision",
        hunter_revenge: "The hunter takes aim",
        game_over: "The game has ended",
        cupid_turn: "Cupid prepares to strike",
        couple_reveal: "The lovers meet in secret",
        thief_turn: "The thief makes a choice",
        sheriff_election: "Sheriff election begins",
        sheriff_speeches: "Candidates make their speeches",
        sheriff_voting: "The village votes for Sheriff",
      },
      // Death causes
      deathCauses: {
        werewolf_kill: "killed by werewolves",
        witch_poison: "poisoned by the witch",
        hunter_shot: "shot by the hunter",
        vote: "eliminated by vote",
        couple_death: "died of heartbreak",
        eliminated: "eliminated",
      },
    },
  },

  "zh-TW": {
    appTitle: "AI 狼人殺",
    appSubtitle: "觀看 AI 玩狼人殺",
    appArena: "AI 競技場",

    ui: {
      collapsePanel: "收起面板",
      showSpeech: "展開發言",
      showAiMinds: "展開思維",
      edit: "管理",
      starting: "啟動中...",
      settingsButton: "設定",
    },

    setup: {
      title: "遊戲設置",
      subtitle: "設定你的 AI 狼人殺遊戲",
      language: "語言",
      playerCount: "玩家人數",
      playerCountHint: "建議：6-10人",
      roleDistribution: "角色配置",
      roleDistributionHint: "設定每位玩家的角色",
      presets: "快速配置",
      customRoles: "自訂角色",
      totalRoles: "總計",
      rolesMatch: "角色數量正確",
      rolesMismatch: "個角色，需要",
      discussionRounds: "討論回合",
      discussionRoundsHint: "每天的討論回合數",
      models: "AI 模型",
      modelsHint: "選擇要使用的模型",
      addModel: "新增模型",
      modelAssignment: "模型分配方式",
      random: "隨機分配",
      roundRobin: "輪流分配",
      teams: "團隊對戰",
      playerNames: "玩家名稱",
      playerNamesHint: "每位玩家的名稱",
      startGame: "開始遊戲",
      configureApi: "設定 API",
      gameSettingsTitle: "遊戲設定",
      configureModelsHint: "請在設定中配置模型",
      setupKeysHint: "請設定 API 金鑰",
      unavailableModels:
        "模型無法使用或供應商不明。請重新啟用，或移除後重新選擇模型。",
      personasCanRepeat: "個人設（可重複使用）",
    },

    game: {
      villageRoster: "村民名冊",
      eventLog: "事件紀錄",
      agentMinds: "AI 思維",
      godView: "觀察者",
      live: "即時",
      review: "回顧",
      playerHistory: "玩家歷史",
      speaking: "發言中",
      viewing: "檢視中",
      eliminated: "已淘汰",
      stopGame: "停止遊戲",
      newGame: "新遊戲",
      round: "回合",
      elapsedTime: "經過時間",
      model: "模型",
      faction: "陣營",
      persona: "人設",
      temperament: "風格",
      status: "狀態",
      alive: "存活",
      survivors: "存活者",
      currentPhase: "目前階段",
      nowActive: "正在行動",
      processing: "處理中...",
      waiting: "等待中",
    },

    agentMinds: {
      internalReasoning: "可見 AI 內部推理",
      clickToViewHistory: "點擊任意玩家查看完整歷史",
      clickToReviewDecisions: "點擊任意玩家回顧其決策",
      gameEnded: "遊戲結束",
      clickPlayerToReview: "點擊任意玩家卡片回顧其歷史",
      waitingForActivity: "等待 AI 活動...",
      startGameToSee: "開始遊戲以查看 AI 推理",
      othersListening: "其他人在聆聽",
      recentDecisions: "最近決策",
      noActivityYet: "尚無活動紀錄",
      returnToLive: "返回即時模式",
      context: "情境脈絡",
      thinking: "內部思考",
      publicSpeech: "公開發言",
      reactingTo: "回應對象",
      noSpeechYet: "尚無發言",
    },

    liveSpeech: {
      title: "即時發言",
      subtitle: "目前公開討論",
      noSpeechYet: "尚無發言。遊戲即將開始...",
      currentSpeaker: "目前發言者",
    },

    phases: {
      setup: "設置",
      sheriff_election: "警長選舉",
      sheriff_speeches: "警長競選演說",
      sheriff_voting: "警長投票",
      night_start: "天黑了",
      thief_turn: "小偷行動",
      cupid_turn: "丘比特行動",
      couple_reveal: "情侶相認",
      seer_turn: "預言家行動",
      werewolf_turn: "狼人行動",
      witch_turn: "女巫行動",
      night_resolve: "夜晚結算",
      day_start: "天亮了",
      discussion: "討論",
      voting: "投票",
      day_resolve: "白天結算",
      hunter_revenge: "獵人反擊",
      game_over: "遊戲結束",
    },

    roles: {
      werewolf: "狼人",
      villager: "村民",
      seer: "預言家",
      witch: "女巫",
      hunter: "獵人",
      cupid: "丘比特",
      thief: "小偷",
      little_girl: "小女孩",
    },

    factions: {
      werewolf: "狼人",
      villager: "村民",
    },

    decisions: {
      werewolf_target: "選擇目標",
      werewolf_discuss: "狼群討論",
      seer_check: "查驗中",
      witch_save: "考慮救人",
      witch_poison: "考慮毒人",
      hunter_revenge: "復仇中",
      discussion: "發言中",
      vote: "投票中",
      listen: "聆聽中",
      cupid_select: "丘比特連線",
      thief_swap: "盜賊選擇",
      little_girl_peek: "偷看中",
      sheriff_speech: "競選演說",
      sheriff_vote: "警長投票",
    },

    events: {
      speech: "發言",
      sheriffSpeech: "警長演說",
      vote: "投票",
      death: "死亡",
      coupleDeath: "情侶殉情",
      listening: "聆聽",
      werewolfAttack: "狼人襲擊",
      wolfPackDiscussion: "狼群討論",
      seerInvestigation: "預言家查驗",
      witchAction: "女巫行動",
      hunterRevenge: "獵人反擊",
      cupidSelection: "丘比特連線",
      coupleRevealed: "情侶公開",
      thiefSwap: "小偷換牌",
      littleGirlPeek: "小女孩偷看",
      peacefulNight: "平安夜 - 無人死亡",
      voteTied: "平票 - 無人被處決",
    },

    actions: {
      votedFor: "投給",
      abstained: "棄票",
      targeted: "選定",
      investigated: "查驗",
      saved: "救活",
      poisoned: "毒殺",
      shot: "射殺",
      didNotShoot: "未開槍",
      linked: "連結",
      and: "和",
      chose: "選擇",
      keptRole: "保留原身分",
      peeked: "偷看",
      didNotPeek: "未偷看",
      caughtPeeking: "偷看被抓到了！",
      sawWerewolves: "看到狼人",
    },

    legend: {
      villagerTeam: "村民陣營",
      werewolfTeam: "狼人陣營",
      eliminated: "已淘汰",
    },

    settings: {
      title: "設定",
      apiConfiguration: "API 設定",
      keysStoredLocally: "金鑰儲存於瀏覽器本地",
      apiKeys: "API 金鑰",
      openaiKey: "OpenAI API 金鑰",
      openaiKeyHint: "GPT-4、GPT-4o 和 o1 模型需要此金鑰",
      ollamaUrl: "Ollama 伺服器",
      ollamaUrlHint: "伺服器使用 OLLAMA_BASE_URL 設定。",
      securityNote: "安全提示：",
      securityNoteText:
        "瀏覽器會儲存 OpenAI 金鑰。遊戲期間會將金鑰傳給 Nightfall。",
      clearAll: "清除全部",
      save: "儲存",
      saved: "已儲存！",
      saveConfiguration: "儲存設定",
      cancel: "取消",
      done: "完成",
    },

    modelManagement: {
      title: "模型管理",
      configuredModels: "已設定模型",
      fetchModels: "取得模型",
      fetching: "取得中...",
      addCustomModel: "新增自訂模型",
      modelId: "模型 ID",
      displayName: "顯示名稱",
      add: "新增",
      noModelsConfigured: "尚未設定模型",
      fetchError: "無法取得模型",
      fetchSuccess: "已成功取得模型",
      enabledForGame: "已啟用",
      customModel: "自訂",
      remove: "移除",
      provider: "提供者",
      openaiModels: "OpenAI 模型",
      ollamaModels: "Ollama 模型",
    },

    personaManagement: {
      title: "AI 人設",
      subtitle: "設定 AI 代理的性格風格",
      enabledPersonas: "已啟用人設",
      assignment: "人設分配",
      none: "無",
      random: "隨機",
      roundRobin: "輪流",
      noneDesc: "不套用性格設定",
      randomDesc: "隨機分配人設給玩家",
      roundRobinDesc: "依序輪流分配人設",
      enable: "啟用",
      disable: "停用",
    },

    personaLabels: {
      analytical: "分析型",
      aggressive: "激進型",
      cautious: "謹慎型",
      dramatic: "戲劇型",
      strategic: "策略型",
      friendly: "友善型",
    },

    gameOver: {
      title: "遊戲結束",
      werewolvesWin: "狼人獲勝！",
      villagersWin: "村民獲勝！",
      viewResults: "查看結果",
    },

    common: {
      loading: "載入中...",
      error: "錯誤",
      noPlayers: "尚無玩家",
      player: "玩家",
      players: "玩家",
    },

    narrator: {
      narrator: "主持人",
      system: "系統",
      enteringPhase: "進入",
      peacefulNight: "昨晚是平安夜，沒有人死亡",
      deathsLastNight: "人死亡",
      eliminatedByVote: "被投票處決",
      voteInconclusive: "投票沒有結果",
      votedFor: "投票給",
      abstained: "棄票",
      witchSaved: "女巫使用解藥救了",
      witchPoisoned: "女巫對",
      witchNoAction: "女巫選擇不使用藥水",
      seerResult: "是",
      werewolvesTargeted: "狼人選擇攻擊",
      hunterShot: "開槍射殺了",
      hunterNoShot: "選擇不開槍",
      hunter: "獵人",
      coupleLinked: "將以下玩家連結為情侶",
      loversDiscover: "發現彼此相愛",
      diesOfHeartbreak: "因失去以下玩家而心碎死亡",
      thiefBecame: "盜賊選擇成為",
      thiefKeptRole: "盜賊保留了原本的身份",
      littleGirlCaught: "偷看時被狼人發現了！",
      littleGirlPeeked: "偷偷窺視狼人...",
      littleGirlDidNotPeek: "決定不偷看",
      sheriffElected: "當選警長！",
      werewolvesWin: "狼人陣營獲勝！",
      villagersWin: "村民陣營獲勝！",
    },

    eventLog: {
      title: "事件紀錄",
      waiting: "等待遊戲事件...",
      events: "個事件",
      // Event titles
      gameStarted: "遊戲開始",
      phaseChange: "階段變更",
      death: "死亡",
      discussion: "討論",
      listening: "聆聽中",
      vote: "投票",
      voteResult: "投票結果",
      seerVision: "預言家視野",
      werewolfAttack: "狼人襲擊",
      wolfPack: "狼群",
      witchSave: "女巫救人",
      witchPoison: "女巫毒殺",
      witch: "女巫",
      hunterRevenge: "獵人復仇",
      nightSummary: "夜晚總結",
      gameOver: "遊戲結束",
      system: "系統",
      cupidsChoice: "丘比特的選擇",
      loversMeet: "情侶相認",
      heartbreak: "心碎",
      thiefsChoice: "小偷的選擇",
      littleGirlPeeks: "小女孩偷看",
      littleGirlCaught: "小女孩被抓！",
      sheriffElected: "警長當選",
      campaignSpeech: "競選演說",
      unknownEvent: "未知事件",
      // Event messages
      playersJoined: "位玩家加入了村莊。",
      wasDeathCause: "被",
      isProcessing: "正在處理討論內容...",
      listeningTo: "正在聆聽",
      votesFor: "投票給",
      abstains: "棄權",
      voteEliminated: "被投票處決。",
      voteInconclusive: "投票無結果，無人被處決。",
      investigated: "查驗了",
      werewolf: "狼人！",
      villagerFaction: "村民",
      werewolvesTarget: "狼人鎖定目標：",
      witchUsesAntidote: "女巫使用了解藥。",
      witchUsesAntidoteOn: "女巫對以下玩家使用了解藥：",
      witchUsesPoison: "女巫對以下玩家使用了毒藥：",
      witchNoAction: "女巫沒有採取行動。",
      hunterShoots: "射殺了",
      hunterNoShoot: "選擇不開槍。",
      nightPeaceful: "平安夜，無人死亡。",
      nightClaimed: "這個夜晚奪走了",
      werewolvesWin: "狼人獲勝！",
      villagersWin: "村民獲勝！",
      cupidLinks: "將以下玩家連結為情侶：",
      loversDiscover: "發現彼此相愛。",
      diesOfHeartbreak: "因失去以下玩家而心碎死亡：",
      thiefBecomes: "選擇成為",
      thiefKeepsRole: "保留原本的身分。",
      peeksDuringWerewolf: "在狼人會議期間小心地偷看。",
      decidesNotToPeek: "決定不偷看。",
      caughtByWerewolves: "偷看時被狼人發現了！",
      electedSheriff: "當選為警長！",
      // Phase descriptions
      phaseDescriptions: {
        setup: "遊戲設置",
        night_start: "夜幕降臨村莊...",
        werewolf_turn: "狼人甦醒開始狩獵",
        seer_turn: "預言家窺探黑暗",
        witch_turn: "女巫準備她的藥水",
        night_resolve: "夜晚即將結束",
        day_start: "太陽升起照耀村莊",
        discussion: "村民聚集討論",
        voting: "投票時間！",
        day_resolve: "村莊已做出決定",
        hunter_revenge: "獵人瞄準目標",
        game_over: "遊戲結束",
        cupid_turn: "丘比特準備射出愛神之箭",
        couple_reveal: "情侶在秘密中相認",
        thief_turn: "小偷做出選擇",
        sheriff_election: "警長選舉開始",
        sheriff_speeches: "候選人發表競選演說",
        sheriff_voting: "村莊投票選舉警長",
      },
      // Death causes
      deathCauses: {
        werewolf_kill: "被狼人殺死",
        witch_poison: "被女巫毒死",
        hunter_shot: "被獵人射殺",
        vote: "被投票處決",
        couple_death: "心碎而死",
        eliminated: "被淘汰",
      },
    },
  },
};

/**
 * Player names - common everyday names (菜市場名)
 */
export const PLAYER_NAMES: Record<Locale, string[]> = {
  en: [
    "John",
    "Mary",
    "David",
    "Sarah",
    "Michael",
    "Jennifer",
    "James",
    "Lisa",
    "Robert",
    "Emily",
  ],
  "zh-TW": [
    "志明",
    "淑芬",
    "俊傑",
    "雅婷",
    "家豪",
    "怡君",
    "建宏",
    "美玲",
    "冠宇",
    "佳琪",
  ],
};

/**
 * Get translations for a locale
 */
export function getTranslations(locale: Locale): UITranslations {
  return translations[locale] || translations.en;
}

/**
 * Get player names for a locale
 */
export function getPlayerNames(locale: Locale): string[] {
  return PLAYER_NAMES[locale] || PLAYER_NAMES.en;
}
