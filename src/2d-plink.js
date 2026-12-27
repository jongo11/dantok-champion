// tools/23-make-sfx.mjs가 만든 파일이라 직접 고치지 않는다. 소리: plinkfx 0.3.0 (소리 CC0, 코드 MIT, Copyright (c) 2026 Maximilian Feix, tools/plinkfx/LICENSE)
const PLINK = {"tap":[{"varyF":1.5,"varyG":1,"layers":[{"wave":"noise","bp":2000,"q":2,"a":0.0015,"d":0.008,"shape":-5,"gain":0.4},{"wave":"modal","freq":240,"modes":[1,2.32,4.25],"a":0.0015,"d":0.12,"shape":-4,"drive":1,"gain":1.2},{"wave":"pink","lp":1200,"lpTo":300,"a":0.0015,"d":0.07,"shape":-5,"drive":1.5},{"wave":"noise","bp":2600,"q":3,"at":0.06,"a":0.0015,"d":0.006,"shape":-6,"gain":0.4},{"wave":"modal","freq":900,"modes":[1,2.32],"at":0.06,"a":0.0015,"d":0.03,"shape":-5,"gain":0.3}],"limit":1,"gain":0.688},1,0.349,0.14,2],"no":[{"layers":[{"wave":"metal","freq":700,"bp":1500,"q":2,"at":0,"a":0.0015,"d":0.05,"shape":3,"gain":1},{"wave":"pink","lp":600,"at":0,"a":0.0015,"d":0.04,"shape":3,"drive":1,"gain":0.4},{"wave":"metal","freq":760,"bp":1500,"q":2,"at":0.06,"a":0.0015,"d":0.05,"shape":3,"gain":0.85},{"wave":"pink","lp":600,"at":0.06,"a":0.0015,"d":0.04,"shape":3,"drive":1,"gain":0.33},{"wave":"metal","freq":820,"bp":1500,"q":2,"at":0.12,"a":0.0015,"d":0.05,"shape":3,"gain":0.7},{"wave":"pink","lp":600,"at":0.12,"a":0.0015,"d":0.04,"shape":3,"drive":1,"gain":0.26},{"wave":"metal","freq":880,"bp":1500,"q":2,"at":0.2,"a":0.0015,"d":0.05,"shape":3,"gain":0.55},{"wave":"pink","lp":600,"at":0.2,"a":0.0015,"d":0.04,"shape":3,"drive":1,"gain":0.19}],"limit":1,"gain":1.98},0.85,0.14,0.3,1],"swing":[{"vary":1,"varyF":3,"varyG":1.5,"layers":[{"wave":"noise","bp":900,"bpTo":2600,"q":2.5,"a":0.06,"d":0.1,"shape":2},{"wave":"noise","bp":2600,"bpTo":900,"q":2,"at":0.08,"a":0.02,"d":0.22,"shape":-4,"gain":0.45}],"limit":1,"gain":2.76},0.95,0.071,0.26,4],"foe":[{"vary":1,"varyF":3,"varyG":1.5,"layers":[{"wave":"noise","bp":500,"bpTo":1400,"q":1.5,"a":0.06,"d":0.03,"shape":1,"drive":1},{"wave":"noise","bp":1400,"bpTo":500,"q":1.5,"at":0.06,"a":0.01,"d":0.25,"shape":-4,"drive":1}],"limit":1,"gain":1.23},0.75,0.073,0.34,3],"cue":[{"vary":0.6,"varyF":1.5,"verb":[0.35,0.2],"layers":[{"wave":"modal","freq":1450,"modes":[1,2.756,5.404],"a":0.001,"d":0.8,"shape":-3,"gain":0.6,"at":0}],"limit":1,"gain":0.66},0.95,0.148,0.16,2],"red":[{"vary":0.1,"verb":[0.75,0.35],"layers":[{"wave":"saw","freq":220,"lp":1900,"lpTo":600,"a":0.005,"h":0.05,"d":1.2,"shape":-3,"drive":1},{"wave":"saw","freq":233,"lp":1900,"lpTo":600,"a":0.005,"h":0.05,"d":1.2,"shape":-3,"drive":1},{"wave":"saw","freq":311,"lp":1900,"lpTo":600,"a":0.005,"h":0.05,"d":1.2,"shape":-3,"gain":0.7},{"wave":"brown","lp":300,"a":0.0015,"d":0.8,"shape":-4,"gain":0.7}],"gain":0.154},0.85,0.409,0.75,1],"parry":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.35,0.2],"layers":[{"wave":"modal","freq":1450,"modes":[1,2.756,5.404],"a":0.0015,"d":0.8,"shape":-3,"gain":0.396},{"wave":"sine","freq":3300,"fm":[1.41,2,0.15],"vib":[7,0.1],"a":0.0015,"d":0.7,"shape":-3,"gain":0.132},{"wave":"metal","freq":420,"bp":1600,"q":1.5,"a":0.001,"d":0.25,"shape":3,"drive":1,"gain":0.289},{"wave":"noise","lp":2000,"a":0.001,"d":0.05,"shape":3,"drive":1.5,"gain":0.174},{"wave":"sine","freq":180,"to":100,"a":0.001,"d":0.14,"drive":1,"gain":0.203},{"wave":"pink","bp":1000,"bpTo":350,"q":0.9,"at":0.002,"a":0.001,"d":0.16,"shape":-6,"drive":2,"gain":0.535},{"wave":"sine","freq":140,"to":60,"at":0.004,"a":0.001,"d":0.25,"shape":-5,"drive":1.5,"gain":0.481}]},0.8,0.334,0.6,3],"block":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.2,0.12],"layers":[{"wave":"metal","freq":420,"bp":1500,"q":1.5,"a":0.0015,"d":0.25,"shape":3,"drive":1,"gain":0.579},{"wave":"noise","lp":2000,"a":0.0015,"d":0.05,"shape":3,"drive":1.5,"gain":0.347},{"wave":"sine","freq":180,"to":100,"a":0.0015,"d":0.14,"drive":1,"gain":0.405},{"wave":"noise","bp":2200,"q":1.5,"a":0.0015,"d":0.012,"shape":-5,"drive":2,"gain":0.544},{"wave":"modal","freq":190,"modes":[1,2.32,4.25,6.63],"a":0.0015,"d":0.2,"shape":-5,"drive":1,"gain":0.544},{"wave":"pink","lp":1200,"a":0.0015,"d":0.08,"shape":-6,"drive":1.5,"gain":0.381},{"wave":"sine","freq":120,"to":60,"a":0.0015,"d":0.12,"shape":-5,"gain":0.272}]},1,0.275,0.32,3],"raise":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"layers":[{"wave":"pink","bp":1300,"q":1,"a":0.02,"d":0.12,"shape":-3,"gain":2.763,"at":0},{"wave":"metal","freq":1100,"hp":2500,"lp":3600,"at":0.048,"a":0.0015,"d":0.06,"shape":-5,"gain":1.535},{"wave":"metal","freq":1350,"hp":2500,"lp":3600,"at":0.078,"a":0.0015,"d":0.08,"shape":-5,"gain":1.228},{"wave":"noise","bp":900,"q":1.5,"at":0.048,"a":0.0015,"d":0.03,"shape":-5,"gain":1.228},{"wave":"noise","bp":500,"bpTo":1400,"q":1.5,"a":0.06,"d":0.03,"shape":1,"drive":1,"at":0,"gain":0.615},{"wave":"modal","freq":190,"modes":[1,2.32,4.25,6.63],"a":0.001,"d":0.2,"shape":-5,"drive":1,"at":0.05,"gain":0.544}]},1,0.117,0.24,4],"hit":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.15,0.08],"layers":[{"wave":"noise","bp":1400,"a":0.0015,"d":0.012,"shape":-5,"gain":0.458},{"wave":"pink","bp":1000,"bpTo":350,"q":0.9,"at":0.002,"a":0.0015,"d":0.16,"shape":-6,"drive":2,"gain":0.764},{"wave":"sine","freq":140,"to":60,"at":0.004,"a":0.0015,"d":0.25,"shape":-5,"drive":1.5,"gain":0.688},{"wave":"brown","lp":250,"at":0.01,"a":0.002,"d":0.3,"shape":-5,"gain":0.191},{"wave":"noise","hp":2000,"a":0.0015,"d":0.006,"shape":-6,"gain":0.1},{"wave":"modal","freq":1550,"modes":[1,2.76,5.4,8.93],"a":0.0015,"d":0.7,"shape":-4,"gain":0.124},{"wave":"modal","freq":2300,"modes":[1,1.47,2.09,2.56],"a":0.0015,"d":0.45,"shape":-4,"gain":0.087},{"wave":"noise","bp":700,"q":3,"a":0.0015,"d":0.05,"shape":-6,"drive":1,"gain":0.075},{"wave":"noise","bp":2400,"bpTo":2400,"q":3,"at":0.01,"a":0.005,"d":0.25,"shape":-4,"gain":0.031}]},1.1,0.418,0.28,4],"fist":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.15,0.08],"layers":[{"wave":"noise","bp":1400,"a":0.0015,"d":0.012,"shape":-5,"gain":0.458},{"wave":"pink","bp":1000,"bpTo":350,"q":0.9,"at":0.002,"a":0.0015,"d":0.16,"shape":-6,"drive":2,"gain":0.764},{"wave":"sine","freq":140,"to":60,"at":0.004,"a":0.0015,"d":0.25,"shape":-5,"drive":1.5,"gain":0.688},{"wave":"brown","lp":250,"at":0.01,"a":0.002,"d":0.3,"shape":-5,"gain":0.191},{"wave":"noise","bp":700,"bpTo":2200,"q":0.8,"a":0.05,"h":0.1,"d":0.4,"shape":2,"drive":1.5,"gain":0.209},{"wave":"brown","lp":600,"a":0.02,"d":0.5,"gain":0.167,"drive":1},{"wave":"crunch","freq":180,"hp":2500,"a":0.05,"d":0.45,"gain":0.052}]},1.05,0.5,0.36,4],"heavy":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.35,0.15],"layers":[{"wave":"noise","bp":1600,"q":0.8,"a":0.0015,"d":0.012,"shape":-5,"gain":0.461},{"wave":"crunch","freq":2600,"to":300,"a":0.0015,"d":0.18,"shape":-4,"lp":4000,"drive":1,"gain":0.526},{"wave":"pink","bp":500,"bpTo":180,"q":0.9,"at":0.002,"a":0.0015,"d":0.25,"shape":-5,"drive":2.5,"gain":0.658},{"wave":"sine","freq":120,"to":55,"at":0.003,"a":0.0015,"d":0.3,"shape":-5,"drive":1.5,"gain":0.461},{"wave":"brown","lp":300,"at":0.01,"a":0.002,"d":0.45,"shape":-4,"gain":0.197},{"wave":"noise","hp":2000,"a":0.0015,"d":0.006,"shape":-6,"gain":0.1},{"wave":"modal","freq":1550,"modes":[1,2.76,5.4,8.93],"a":0.0015,"d":0.7,"shape":-4,"gain":0.124},{"wave":"modal","freq":2300,"modes":[1,1.47,2.09,2.56],"a":0.0015,"d":0.45,"shape":-4,"gain":0.087},{"wave":"noise","bp":700,"q":3,"a":0.0015,"d":0.05,"shape":-6,"drive":1,"gain":0.075},{"wave":"noise","bp":2400,"bpTo":2400,"q":3,"at":0.01,"a":0.005,"d":0.25,"shape":-4,"gain":0.031}]},0.95,0.347,0.6,3],"hurt":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"layers":[{"wave":"noise","bp":3200,"q":2,"at":0,"a":0.001,"d":0.01,"shape":-6,"gain":0.203},{"wave":"pink","lp":1000,"lpTo":300,"at":0,"a":0.001,"d":0.09,"shape":-6,"drive":2,"gain":0.677},{"wave":"sine","freq":160,"to":70,"at":0,"a":0.001,"d":0.16,"shape":-5,"drive":1,"gain":0.677},{"wave":"brown","lp":250,"at":0.005,"a":0.002,"d":0.22,"shape":-5,"gain":0.203},{"wave":"noise","bp":1800,"q":1,"a":0.0015,"d":0.015,"shape":-5,"gain":0.117},{"wave":"modal","freq":620,"modes":[1,2.756,5.404,8.933],"a":0.0015,"d":0.7,"shape":-3,"gain":0.195},{"wave":"metal","freq":500,"bp":1800,"q":1.5,"a":0.0015,"d":0.3,"shape":-4,"gain":0.078},{"wave":"modal","freq":640,"modes":[1,2.756,5.404],"at":0.15,"a":0.0015,"d":0.4,"shape":-4,"gain":0.068}]},0.85,0.571,0.36,2],"kill":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.25,0.1],"layers":[{"wave":"pink","lp":900,"a":0.001,"d":0.1,"shape":-5,"drive":1.5,"gain":0.739},{"wave":"sine","freq":95,"to":40,"a":0.001,"d":0.25,"shape":-4,"drive":1,"gain":0.739},{"wave":"pink","lp":700,"at":0.13,"a":0.001,"d":0.07,"shape":-5,"gain":0.369},{"wave":"noise","bp":1600,"q":1,"at":0.13,"a":0.001,"d":0.02,"shape":-5,"gain":0.222},{"wave":"noise","hp":1200,"a":0.0015,"d":0.03,"shape":3,"gain":0.112},{"wave":"brown","lp":2500,"lpTo":200,"a":0.0015,"d":0.5,"shape":2.5,"drive":1.5,"gain":0.448},{"wave":"noise","lp":2500,"lpTo":500,"a":0.0015,"d":0.3,"shape":3,"drive":1,"gain":0.16},{"wave":"sine","freq":150,"to":45,"curve":3,"at":0.004,"a":0.0015,"d":0.3,"shape":2,"drive":1.5,"gain":0.256}]},1,0.64,0.6,3],"fin":[{"verb":[0.45,0.22],"layers":[{"wave":"noise","hp":1500,"a":0.0015,"d":0.06,"shape":3,"gain":0.6},{"wave":"brown","lp":1100,"lpTo":140,"a":0.002,"d":1.1,"shape":2.5,"drive":1.2,"gain":1.4},{"wave":"sine","freq":110,"to":36,"curve":3,"a":0.0015,"d":0.5,"shape":2,"drive":1},{"wave":"crunch","freq":3000,"to":300,"a":0.0015,"d":0.35,"shape":3,"lp":5000,"gain":0.4}],"gain":0.299},1,1.683,1.3,1],"coin":[{"vary":0.6,"varyG":3,"verb":[0.25,0.15],"layers":[{"wave":"modal","freq":2600,"modes":[1,1.73,2.33,3.91],"at":0,"a":0.001,"d":0.16,"shape":-5,"gain":0.8},{"wave":"modal","freq":3100,"modes":[1,1.73,2.33,3.91],"at":0.05,"a":0.001,"d":0.18,"shape":-5,"gain":0.74}],"gain":0.463},0.62,0.209,0.3,3],"buy":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.25,0.15],"layers":[{"wave":"modal","freq":2600,"modes":[1,1.73,2.33,3.91],"at":0,"a":0.001,"d":0.16,"shape":-5,"gain":0.222},{"wave":"modal","freq":3100,"modes":[1,1.73,2.33,3.91],"at":0.05,"a":0.001,"d":0.18,"shape":-5,"gain":0.206},{"wave":"modal","freq":2800,"modes":[1,1.73,2.33,3.91],"at":0.09,"a":0.001,"d":0.2,"shape":-5,"gain":0.189},{"wave":"modal","freq":3500,"modes":[1,1.73,2.33,3.91],"at":0.15,"a":0.001,"d":0.22,"shape":-5,"gain":0.172},{"wave":"modal","freq":2950,"modes":[1,1.73,2.33,3.91],"at":0.19,"a":0.001,"d":0.24,"shape":-5,"gain":0.156},{"wave":"pink","bp":1800,"q":1,"a":0.02,"d":0.12,"shape":-3,"gain":1.934},{"wave":"metal","freq":1100,"hp":2500,"lp":6000,"at":0.08,"a":0.0015,"d":0.06,"shape":-5,"gain":1.074},{"wave":"metal","freq":1350,"hp":2500,"lp":6000,"at":0.13,"a":0.0015,"d":0.08,"shape":-5,"gain":0.86},{"wave":"noise","bp":900,"q":1.5,"at":0.08,"a":0.0015,"d":0.03,"shape":-5,"gain":0.86}]},0.8,0.188,0.6,1],"perk":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.4,0.22],"layers":[{"wave":"metal","freq":900,"bp":2600,"a":0.0015,"d":0.06,"gain":0.134},{"wave":"triangle","freq":659,"arp":[0,7,12,19],"arpRate":0.07,"at":0.05,"a":0.002,"h":0.2,"d":0.4,"shape":2,"gain":0.267},{"wave":"sine","freq":2637,"fm":[2,1,0.2],"at":0.26,"a":0.002,"d":0.5,"shape":3,"gain":0.08},{"wave":"pink","bp":400,"bpTo":1500,"q":1,"a":0.04,"d":0.4,"shape":-3,"drive":1,"gain":0.416},{"wave":"brown","lp":400,"a":0.03,"h":0.15,"d":0.5,"shape":-3,"gain":0.333},{"wave":"sine","freq":90,"to":50,"a":0.02,"d":0.2,"shape":-4,"gain":0.208},{"wave":"noise","bp":2500,"q":3,"at":0.08,"a":0.0015,"d":0.008,"shape":-5,"gain":0.187},{"wave":"noise","bp":2600,"q":3,"at":0.15,"a":0.0015,"d":0.008,"shape":-5,"gain":0.175},{"wave":"noise","bp":2600,"q":3,"at":0.21,"a":0.0015,"d":0.008,"shape":-5,"gain":0.162},{"wave":"noise","bp":2500,"q":3,"at":0.3,"a":0.0015,"d":0.008,"shape":-5,"gain":0.15},{"wave":"noise","bp":2600,"q":3,"at":0.36,"a":0.0015,"d":0.008,"shape":-5,"gain":0.137},{"wave":"noise","bp":2600,"q":3,"at":0.45,"a":0.0015,"d":0.008,"shape":-5,"gain":0.125},{"wave":"noise","bp":2500,"q":3,"at":0.52,"a":0.0015,"d":0.008,"shape":-5,"gain":0.112},{"wave":"noise","bp":2600,"q":3,"at":0.6,"a":0.0015,"d":0.008,"shape":-5,"gain":0.1}]},0.8,0.193,1.2,1],"up":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"layers":[{"wave":"pink","bp":400,"bpTo":1500,"q":1,"a":0.04,"d":0.4,"shape":-3,"drive":1,"gain":0.833},{"wave":"brown","lp":400,"a":0.03,"h":0.15,"d":0.5,"shape":-3,"gain":0.666},{"wave":"sine","freq":90,"to":50,"a":0.02,"d":0.2,"shape":-4,"gain":0.416},{"wave":"noise","bp":2500,"q":3,"at":0.08,"a":0.0015,"d":0.008,"shape":-5,"gain":0.375},{"wave":"noise","bp":2600,"q":3,"at":0.15,"a":0.0015,"d":0.008,"shape":-5,"gain":0.35},{"wave":"noise","bp":2600,"q":3,"at":0.21,"a":0.0015,"d":0.008,"shape":-5,"gain":0.325},{"wave":"noise","bp":2500,"q":3,"at":0.3,"a":0.0015,"d":0.008,"shape":-5,"gain":0.3},{"wave":"noise","bp":2600,"q":3,"at":0.36,"a":0.0015,"d":0.008,"shape":-5,"gain":0.275},{"wave":"noise","bp":2600,"q":3,"at":0.45,"a":0.0015,"d":0.008,"shape":-5,"gain":0.25},{"wave":"noise","bp":2500,"q":3,"at":0.52,"a":0.0015,"d":0.008,"shape":-5,"gain":0.225},{"wave":"noise","bp":2600,"q":3,"at":0.6,"a":0.0015,"d":0.008,"shape":-5,"gain":0.2},{"wave":"triangle","freq":523,"arp":[0,4,7,12],"arpRate":0.08,"a":0.003,"h":0.35,"d":0.45,"shape":2,"vib":[5.5,0.12],"gain":0.156},{"wave":"triangle","duty":0.25,"freq":1046,"arp":[0,4,7,12],"arpRate":0.08,"a":0.003,"h":0.3,"d":0.4,"lp":4000,"gain":0.047},{"wave":"sine","freq":2093,"fm":[2,1,0.2],"at":0.32,"a":0.002,"d":0.6,"shape":3,"gain":0.055}]},0.85,0.23,1.3,1],"fever":[{"vary":0.5,"varyF":1.5,"varyG":1,"limit":1,"gain":1,"verb":[0.3,0.15],"layers":[{"wave":"noise","bp":700,"bpTo":2200,"q":0.8,"a":0.05,"h":0.1,"d":0.4,"shape":2,"drive":1.5,"gain":0.465},{"wave":"brown","lp":600,"a":0.02,"d":0.5,"gain":0.372,"drive":1},{"wave":"crunch","freq":180,"hp":2500,"a":0.05,"d":0.45,"gain":0.116},{"wave":"sine","freq":70,"to":30,"a":0.002,"d":0.8,"shape":2,"drive":1,"gain":0.417},{"wave":"noise","bp":2600,"bpTo":200,"q":2,"a":0.002,"d":0.6,"shape":2,"gain":0.417},{"wave":"triangle","freq":220,"to":55,"lp":1500,"lpTo":200,"a":0.002,"d":0.5,"shape":2,"gain":0.167}]},0.9,0.36,1.2,1],"clear":[{"vary":0.05,"verb":[0.6,0.3],"layers":[{"wave":"pluck","freq":392,"at":0,"a":0.0015,"d":1.1,"shape":-3,"damp":0.999,"blend":0.47,"lp":4000,"gain":0.8},{"wave":"pluck","freq":440.0051229372742,"at":0.055,"a":0.0015,"d":1.1,"shape":-3,"damp":0.999,"blend":0.47,"lp":4000,"gain":0.8},{"wave":"pluck","freq":493.8890515587903,"at":0.11,"a":0.0015,"d":1.1,"shape":-3,"damp":0.999,"blend":0.47,"lp":4000,"gain":0.8},{"wave":"pluck","freq":587.3363741356592,"at":0.165,"a":0.0015,"d":1.1,"shape":-3,"damp":0.999,"blend":0.47,"lp":4000,"gain":0.8},{"wave":"pluck","freq":659.2627895589121,"at":0.22,"a":0.0015,"d":1.1,"shape":-3,"damp":0.999,"blend":0.47,"lp":4000,"gain":0.8},{"wave":"pluck","freq":784,"at":0.275,"a":0.0015,"d":1.1,"shape":-3,"damp":0.999,"blend":0.47,"lp":4000,"gain":0.8},{"wave":"pluck","freq":880.0102458745484,"at":0.33,"a":0.0015,"d":1.1,"shape":-3,"damp":0.999,"blend":0.47,"lp":4000,"gain":0.8},{"wave":"pluck","freq":987.7781031175806,"at":0.385,"a":0.0015,"d":1.1,"shape":-3,"damp":0.999,"blend":0.47,"lp":4000,"gain":0.8}],"gain":1.29},0.75,0.25,1.5,1],"best":[{"vary":0.05,"verb":[0.5,0.25],"layers":[{"wave":"noise","bp":2500,"q":1.5,"a":0.0015,"d":0.006,"shape":-6,"gain":0.3},{"wave":"pluck","freq":523,"at":0,"a":0.0015,"d":0.6,"shape":-3,"damp":0.998,"blend":0.48,"lp":5000,"gain":0.6},{"wave":"pluck","freq":784,"at":0.08,"a":0.0015,"d":0.6,"shape":-3,"damp":0.998,"blend":0.48,"lp":5000,"gain":0.6},{"wave":"pluck","freq":1047,"at":0.16,"a":0.0015,"d":0.6,"shape":-3,"damp":0.998,"blend":0.48,"lp":5000,"gain":0.6},{"wave":"modal","freq":523,"modes":[1,2,2.4,3,4],"at":0.24,"a":0.0015,"d":1,"shape":-3,"gain":0.8}],"gain":0.347},0.85,0.181,1.6,1],"heal":[{"verb":[0.6,0.3],"layers":[{"wave":"sine","freq":523,"arp":[0,4,7,11,14],"arpRate":0.09,"a":0.01,"h":0.35,"d":0.5,"shape":2,"vib":[5,0.1]},{"wave":"sine","freq":1568,"fm":[2,1.2,0.3],"arp":[0,4,7,11,14],"arpRate":0.09,"a":0.01,"h":0.3,"d":0.4,"gain":0.3}],"gain":0.179},0.8,0.208,1.6,1],"over":[{"vary":0.05,"verb":[0.5,0.25],"layers":[{"wave":"triangle","freq":392,"arp":[0,-1,-2,-3],"arpRate":0.28,"a":0.01,"h":1,"d":0.5,"shape":2,"vib":[5,0.25]},{"wave":"triangle","duty":0.5,"freq":196,"arp":[0,-1,-2,-3],"arpRate":0.28,"a":0.01,"h":1,"d":0.5,"lp":1200,"gain":0.35}],"gain":0.2},0.75,0.626,2.6,1],"go":[{"varyF":2,"varyG":1,"verb":[0.7,0.3],"layers":[{"wave":"noise","bp":1200,"at":0.03,"a":0.0015,"d":0.015,"shape":-5,"gain":0.5},{"wave":"noise","bp":160,"q":5,"at":0.03,"a":0.0015,"d":0.4,"shape":-5,"gain":1.3},{"wave":"noise","bp":340,"q":4,"at":0.03,"a":0.0015,"d":0.25,"shape":-5,"gain":0.8},{"wave":"modal","freq":95,"modes":[1,2.32,4.25,6.63],"at":0.03,"a":0.0015,"d":0.5,"shape":-4,"gain":0.6},{"wave":"sine","freq":60,"to":35,"at":0.03,"a":0.0015,"d":0.5,"shape":-5,"gain":0.4},{"wave":"brown","lp":300,"at":0.04,"a":0.002,"d":0.6,"shape":-4,"gain":0.4},{"wave":"modal","freq":1300,"modes":[1,2.76,5.4],"at":0.08,"a":0.0015,"d":0.08,"shape":-5,"gain":0.15}],"limit":1,"gain":1.07},1,0.71,1.1,1],"boss":[{"vary":0.05,"verb":[0.7,0.3],"layers":[{"wave":"saw","freq":73.4,"lp":1200,"lpTo":400,"at":0,"a":0.01,"h":0.15,"d":0.3,"shape":-3,"drive":1.5},{"wave":"saw","freq":110,"lp":1500,"lpTo":500,"at":0,"a":0.01,"h":0.15,"d":0.3,"shape":-3,"gain":0.6},{"wave":"brown","lp":200,"at":0,"a":0.0015,"d":0.4,"shape":-4,"gain":0.6},{"wave":"saw","freq":69.3,"lp":1200,"lpTo":400,"at":0.35,"a":0.01,"h":0.15,"d":0.3,"shape":-3,"drive":1.5},{"wave":"saw","freq":103.8,"lp":1500,"lpTo":500,"at":0.35,"a":0.01,"h":0.15,"d":0.3,"shape":-3,"gain":0.6},{"wave":"brown","lp":200,"at":0.35,"a":0.0015,"d":0.4,"shape":-4,"gain":0.6},{"wave":"saw","freq":65.4,"lp":1200,"lpTo":400,"at":0.7,"a":0.01,"h":0.4,"d":0.3,"shape":-3,"drive":1.5},{"wave":"saw","freq":98,"lp":1500,"lpTo":500,"at":0.7,"a":0.01,"h":0.4,"d":0.3,"shape":-3,"gain":0.6},{"wave":"brown","lp":200,"at":0.7,"a":0.0015,"d":0.4,"shape":-4,"gain":0.6}],"gain":0.146},1,1.062,2,1]};
const plinkCore = () => {
var TAU = Math.PI * 2;
var METAL = [1, 1.483, 1.8, 2.546, 2.63, 3.897];
var rng = (seed) => () => {
  seed = seed + 1831565813 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
var blep = (t, dt) => t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0;
var svf = (sr, q, mode) => {
  let s1 = 0, s2 = 0;
  const k = 1 / q;
  return (x, fc) => {
    const g = Math.tan(Math.PI * Math.min(Math.max(fc, 10), sr * 0.45) / sr);
    const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + g * a2 * v3;
    s1 = 2 * v1 - s1;
    s2 = 2 * v2 - s2;
    return mode ? mode < 2 ? k * v1 : x - k * v1 - v2 : v2;
  };
};
var layer = (L, out, sr, pitch, stretch, noise, fv = 1, gv = 1) => {
  const wave = L.wave || "sine", f0 = (L.freq || 440) * pitch, a = Math.max(L.a ?? 2e-3, 1e-3), h = L.h || 0, d = (L.d ?? 0.2) * stretch, len = a + h + d, sweep = L.sweep || len, curve = L.curve || 1, shape = L.shape || 2, duty = L.duty || 0.5, arpRate = L.arpRate || 0.06, gain = (L.gain ?? 1) * gv, drive = L.drive || 0, fm = L.fm, start = Math.round((L.at || 0) * sr), n = Math.min(Math.round(len * sr), out.length - start), q = L.q || 0.707, filters = [];
  ["lp", "bp", "hp"].forEach((k, m) => L[k] && filters.push([svf(sr, q, m), L[k] * fv, (L[`${k}To`] || L[k]) * fv]));
  let phase = 0, mod = 0, held = 0, b0 = 0, b1 = 0, b2 = 0, br = 0;
  const ph = [...METAL, 0, 0].map(() => noise()), MR = (L.modes || [1, 2.756, 5.404, 8.933]).slice(0, 8), ks = wave == "pluck" ? new Float32Array(n + 1) : ph, fmt = (L.formant || []).map((F) => [svf(sr, 8, 1), F * fv]);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let f = f0;
    if (L.to) {
      let p2 = Math.min(t / sweep, 1);
      if (curve != 1) p2 = 1 - (1 - p2) ** curve;
      f *= (L.to / (L.freq || 440)) ** p2;
    }
    if (L.arp) {
      const k = Math.floor(t / arpRate);
      f *= 2 ** (L.arp[L.loop ? k % L.arp.length : Math.min(k, L.arp.length - 1)] / 12);
    }
    if (L.vib) f *= 2 ** (L.vib[1] * Math.sin(TAU * L.vib[0] * t) / 12);
    const dt = f / sr;
    let p = phase;
    if (fm) {
      p += fm[1] * Math.exp(-t / (fm[2] || 9)) * Math.sin(TAU * mod) / TAU;
      mod = (mod + dt * fm[0]) % 1;
      p -= Math.floor(p);
    }
    let s;
    const w = noise() * 2 - 1;
    switch (wave) {
      case "triangle":
        s = 1 - 4 * Math.abs((p + 0.25) % 1 - 0.5);
        break;
      case "saw":
        s = 2 * p - 1 - blep(p, dt);
        break;
      case "square":
        s = (p < duty ? 1 : -1) + blep(p, dt) - blep((p + 1 - duty) % 1, dt);
        break;
      case "pluck": {
        const k = i - sr / f, j = k | 0, fr = k - j;
        s = j < 1 ? w : (L.blend ?? 0.5) * ((1 - fr) * (ks[j] + ks[j - 1]) + fr * (ks[j + 1] + ks[j])) * (L.damp ?? 0.998);
        ks[i] = s;
        break;
      }
      case "noise":
        s = w;
        break;
      case "pink":
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.963 * b1 + w * 0.2965164;
        b2 = 0.57 * b2 + w * 1.0526913;
        s = (b0 + b1 + b2 + w * 0.1848) * 0.25;
        break;
      case "brown":
        br = (br + 0.02 * w) / 1.02;
        s = br * 3.5;
        break;
      case "crunch":
        if (phase + dt >= 1 || !i) held = w;
        s = held;
        break;
      case "modal":
        s = 0;
        for (let j = 0; j < MR.length; j++) {
          ph[j] = (ph[j] + dt * MR[j]) % 1;
          s += Math.sin(TAU * ph[j]) * Math.exp(-t * MR[j] * 4 / d) / (j + 1);
        }
        break;
      case "metal":
        s = 0;
        for (let j = 0; j < 6; j++) {
          ph[j] = (ph[j] + dt * METAL[j]) % 1;
          s += (ph[j] < 0.5 ? 1 : -1) + blep(ph[j], dt * METAL[j]) - blep((ph[j] + 0.5) % 1, dt * METAL[j]);
        }
        s /= 6;
        break;
      default:
        s = Math.sin(TAU * p);
    }
    phase = (phase + dt) % 1;
    const u = i / n;
    const kt = L.kt ? (f / f0) ** L.kt : 1;
    for (const [fn, from, to] of filters) s = fn(s, from * (to / from) ** u * kt);
    if (fmt.length) {
      let v = 0;
      for (const [fn, F] of fmt) v += fn(s, F * kt);
      s = v;
    }
    const e = t < a ? t / a : t < a + h ? 1 : shape < 0 ? (Math.exp(shape * (t - a - h) / d) - Math.exp(shape)) / (1 - Math.exp(shape)) : (1 - (t - a - h) / d) ** shape;
    s *= e;
    if (drive) s = Math.tanh(s * (1 + drive)) / Math.tanh(1 + drive);
    out[start + i] += s * gain;
  }
};
function render(sound, opts = {}) {
  const sr = opts.sampleRate || 44100, seed = opts.seed || 0, r = rng(seed * 7919 + 17), pitch = seed ? 2 ** ((r() * 2 - 1) * (sound.vary ?? 0.4) / 12) : 1, stretch = (L) => seed && L.d ? 1 + (r() * 2 - 1) * 0.07 : 1, vf = sound.varyF ?? 0;
  const layers = sound.layers.map((L) => [L, stretch(L), seed ? pitch * 2 ** ((r() * 2 - 1) * vf / 12) : 1, seed ? 10 ** ((r() * 2 - 1) * (sound.varyG ?? 0) / 20) : 1]);
  let end = 0;
  for (const [L, s] of layers) end = Math.max(end, (L.at || 0) + Math.max(L.a ?? 2e-3, 1e-3) + (L.h || 0) + (L.d ?? 0.2) * s);
  const echo = sound.echo, verb = sound.verb;
  const tail = (echo ? Math.min(echo[0] * Math.ceil(Math.log(1e-3) / Math.log(echo[1] || 0.01)), 1.5) : 0) + (verb ? 0.2 + verb[0] * 1.8 : 0);
  let x = new Float32Array(Math.ceil((end + tail) * sr) + 1);
  layers.forEach(([L, s, fv, gv], i) => layer(L, x, sr, pitch, s, rng(seed * 1009 + i * 31 + 7), fv, gv));
  if (sound.rate || sound.bits) {
    const hold = sound.rate ? sr / sound.rate : 1, q = sound.bits ? 2 ** (sound.bits - 1) : 0;
    let c = 0, v = 0;
    for (let i = 0; i < x.length; i++) {
      if (++c >= hold || !i) c -= hold > 1 ? hold : c, v = x[i];
      x[i] = q ? Math.round(v * q) / q : v;
    }
  }
  if (echo) {
    const D = Math.round(echo[0] * sr), w = new Float32Array(x.length);
    let lp = 0;
    for (let i = D; i < x.length; i++) {
      lp += 0.5 * (x[i - D] + echo[1] * w[i - D] - lp);
      w[i] = lp;
    }
    for (let i = 0; i < x.length; i++) x[i] += w[i] * echo[2];
  }
  if (verb) {
    const k = sr / 44100, fb = 0.7 + verb[0] * 0.28, wet = new Float32Array(x.length);
    for (const len of [1116, 1188, 1277, 1356]) {
      const L = Math.round(len * k), buf = new Float32Array(L);
      let j = 0, damp = 0;
      for (let i = 0; i < x.length; i++) {
        const y = buf[j];
        damp += 0.6 * (y - damp);
        buf[j] = x[i] + damp * fb;
        wet[i] += y / 4;
        j = (j + 1) % L;
      }
    }
    for (const len of [556, 441]) {
      const L = Math.round(len * k), buf = new Float32Array(L);
      let j = 0;
      for (let i = 0; i < x.length; i++) {
        const y = buf[j], v = wet[i];
        buf[j] = v + y * 0.5;
        wet[i] = y - v;
        j = (j + 1) % L;
      }
    }
    for (let i = 0; i < x.length; i++) x[i] += wet[i] * verb[1];
  }
  const R = 1 - TAU * 20 / sr, g = sound.gain ?? 1;
  let px = 0, py = 0, last = 0;
  for (let i = 0; i < x.length; i++) {
    py = x[i] - px + R * py;
    px = x[i];
    x[i] = py * g;
    if (Math.abs(x[i]) > 3e-4) last = i;
  }
  if (sound.limit) {
    const gl = new Float32Array(x.length), A = sr * 15e-4, Rl = sr * 0.05;
    for (let i = x.length; i--; ) gl[i] = Math.min(0.84 / Math.max(Math.abs(x[i]), 1e-9), 1, i + 1 < x.length ? gl[i + 1] + 1 / A : 1);
    for (let i = 0; i < x.length; i++) x[i] *= gl[i] = Math.min(gl[i], i ? gl[i - 1] + 1 / Rl : 1);
  }
  if (sound.loop) {
    const X = Math.round(sr / 4), L = Math.round(end * sr) - 2 * X;
    for (let i = 0; i < X; i++) x[i] = x[i] * (i / X) ** 0.75 + x[i + L] * (1 - i / X) ** 0.75;
    return x.slice(0, L);
  }
  x = x.slice(0, last + 1);
  const fade = Math.min(Math.round(sr * 5e-3), x.length);
  for (let i = 0; i < fade; i++) x[x.length - 1 - i] *= i / fade;
  return x;
}
return render;
};
