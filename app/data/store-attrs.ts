// מאפיינים מובנים לכל מוצר בחנות, לצורך שבבי מידע בכרטיסים, טבלאות השוואה ו"מצא לי מוצר".
// נגזר מהכותרות והמפרטים בקטלוג (23/09/2026) ונבדק ידנית. אם מוסיפים מוצר: להוסיף שורה כאן.
import { storeProducts, type StoreProduct } from "./store-catalog";

export type Kind =
  | "bullet" | "turret" | "dome" | "fisheye" | "pt" | "lpr" | "camera"
  | "nvr" | "dvr" | "xvr" | "kit"
  | "intercom-kit" | "door-panel" | "monitor" | "terminal" | "keypad" | "accessory"
  | "wifi-pt" | "wifi-bullet";
export type Night = "ir" | "color" | "hybrid";
export type Audio = "none" | "mic" | "two-way";
export type Ai = "none" | "human" | "human-vehicle" | "acusense";

export type Attrs = {
  kind: Kind; mp?: number; night?: Night; range?: number; audio?: Audio; ai?: Ai;
  deter?: boolean; varifocal?: boolean; sd?: boolean; wideSensor?: boolean; angle?: number; ik10?: boolean; wifi?: boolean;
  /** שתי עדשות לתמונה פנורמית אחת (Reolink Duo): נשמר kind fisheye לסינון, אבל זו מצלמת חוץ ולא עין דג */ dual?: boolean;
  channels?: number; bays?: number; poePorts?: number; maxMp?: number; hdd?: string; cams?: number;
  wiring?: "ip" | "2wire" | "4wire" | "hybrid" | "standalone" | "wifi" | "other"; app?: boolean; buttons?: number; auth?: string[];
  /** לאביזר: למה הוא מתאים. קובע את שורת "מתאים ל" (fitLine) */ accessoryFor?: "keypad" | "reolink-bullet" | "reolink-dome" | "dome-turret";
  /** קו הסוללה של Reolink */ solar?: boolean; lte?: boolean; battery?: boolean; panelIncluded?: boolean;
};

export const storeAttrs: Record<string, Attrs> = {
  "ds-kis607-s": {"kind":"intercom-kit","wiring":"ip","wifi":true,"app":true,"auth":["card"],"mp":2},
  "ds-kis212": {"kind":"intercom-kit","wiring":"4wire","app":false,"auth":[],"mp":2},
  "ds-kv8213-wme1": {"kind":"door-panel","mp":2,"wiring":"ip","wifi":true,"app":true,"buttons":2,"auth":["card"]},
  "ds-kv8413-wme1": {"kind":"door-panel","mp":2,"wiring":"ip","wifi":true,"app":true,"buttons":4,"auth":["card"]},
  "ds-kv6124-wbe1": {"kind":"door-panel","mp":4,"wiring":"ip","wifi":false,"app":true,"auth":["card","code"]},
  "ds-kh6350-wte1": {"kind":"monitor","wiring":"ip","wifi":true,"app":true,"auth":[]},
  "ds-k1t502dbfwx-c": {"kind":"terminal","wiring":"ip","wifi":true,"app":true,"auth":["finger","card","code","qr"]},
  "ds-k1t344ebfwx-e1": {"kind":"terminal","wiring":"ip","wifi":true,"app":true,"auth":["face","finger","card","code"]},
  "ds-k1t344mbfwx-e1": {"kind":"terminal","wiring":"ip","wifi":true,"app":true,"auth":["face","finger","card","code","qr"]},
  "ds-k1t323mbfwx-e1": {"kind":"terminal","wiring":"ip","wifi":true,"app":true,"auth":["face","finger","card","code"]},
  "ds-k1t671m": {"kind":"terminal","wiring":"ip","app":true,"auth":["face","card"]},
  "ds-7632nxi-k2": {"kind":"nvr","mp":8,"channels":32,"bays":2,"poePorts":0,"maxMp":12,"ai":"acusense"},
  "ds-7616nxi-k2": {"kind":"nvr","mp":8,"channels":16,"bays":2,"poePorts":0,"maxMp":12,"ai":"acusense"},
  "ds-7616nxi-k1": {"kind":"nvr","mp":8,"channels":16,"bays":1,"poePorts":0,"maxMp":12,"ai":"acusense"},
  "ds-7608nxi-k1-8p": {"kind":"nvr","mp":8,"channels":8,"bays":1,"poePorts":8,"maxMp":12,"ai":"acusense"},
  "ids-7232hqhi-m2-xt": {"kind":"dvr","channels":32,"bays":2,"poePorts":0,"maxMp":8,"ai":"acusense"},
  "ids-7216hqhi-m1-xt": {"kind":"dvr","channels":16,"bays":1,"poePorts":0,"ai":"acusense"},
  "ids-7208hqhi-m1-xt": {"kind":"dvr","channels":8,"bays":1,"poePorts":0,"ai":"acusense"},
  "ids-7204hqhi-m1-xt": {"kind":"dvr","channels":4,"bays":1,"poePorts":0,"ai":"acusense"},
  "ds-2cd2t87g2h-lisu-sl-2-8mm": {"kind":"bullet","mp":8,"night":"hybrid","range":60,"audio":"two-way","ai":"acusense","deter":true,"varifocal":false,"sd":true,"wideSensor":true,"ik10":false},
  "ds-2cd2087g2h-liu-sl-2-8mm": {"kind":"bullet","mp":8,"night":"hybrid","range":40,"audio":"two-way","ai":"acusense","deter":true,"varifocal":false,"sd":true,"wideSensor":true,"ik10":false},
  "hwi-b180ha-lu-2-8mm": {"kind":"bullet","mp":8,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":113,"ik10":false},
  "hwi-t280ha-lu-2-8mm": {"kind":"turret","mp":8,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"ik10":false},
  "ipc3628le-adf28k-wp": {"kind":"turret","mp":8,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":true,"angle":111,"ik10":false},
  "ipc2318le-adf28km-wp": {"kind":"bullet","mp":8,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":true,"angle":111,"ik10":false},
  "ipc3626le-adf28k-wp": {"kind":"turret","mp":6,"night":"color","range":30,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":true,"wideSensor":true,"angle":110,"ik10":false},
  "ipc2316le-adf28km-wp": {"kind":"bullet","mp":6,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":true,"ik10":false},
  "ipc3614lb-af28k-dl2": {"kind":"turret","mp":4,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":93,"ik10":false},
  "ipc2124lb-af28k-dl2": {"kind":"bullet","mp":4,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":93,"ik10":false},
  "ipc3524le-adf28k-wp": {"kind":"dome","mp":4,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":true,"angle":124,"ik10":true},
  "ipc3615le-adf28k-g": {"kind":"turret","mp":5,"night":"ir","range":30,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"ik10":false},
  "nvr302-32b-iq": {"kind":"nvr","mp":12,"channels":32,"bays":2,"poePorts":0,"maxMp":12,"ai":"acusense"},
  "nvr301-08s3": {"kind":"nvr","mp":8,"channels":8,"bays":1,"poePorts":0,"maxMp":8,"ai":"none"},
  "uac-b125-af28lm": {"kind":"bullet","mp":5,"night":"ir","range":40,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":109,"ik10":false},
  "uac-t125-af28lm": {"kind":"turret","mp":5,"night":"ir","range":40,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":109,"ik10":false},
  "xvr301-04g3": {"kind":"xvr","mp":5,"channels":4,"bays":1,"poePorts":0,"maxMp":5,"ai":"none"},
  "xvr301-08g3": {"kind":"xvr","mp":5,"channels":8,"bays":1,"poePorts":0,"maxMp":5,"ai":"none"},
  "visionnet-k-560820": {"kind":"keypad","wiring":"standalone","app":false,"auth":["card","code"]},
  "visionnet-kitcom-2-wire-villa-kit-560789": {"kind":"intercom-kit","wiring":"2wire","app":true,"auth":["card"]},
  "visionnet-kitcom-wifi-2-wire-villa-kit-560791": {"kind":"intercom-kit","wiring":"2wire","app":true,"auth":["keypad"]},
  "visionnet-dh-hybrid-kit-560171": {"kind":"intercom-kit","wiring":"hybrid","app":true,"auth":["card"]},
  "visionnet-2tl-17-560580": {"kind":"monitor","wiring":"2wire","app":false,"auth":["card"]},
  "visionnet-dh-wi-fi-monitor-560975": {"kind":"monitor","wiring":"hybrid","app":true,"auth":["card"]},
  "visionnet-2tl-821-t5-560892": {"kind":"door-panel","wiring":"2wire","app":false,"auth":["face","card","code"]},
  "visionnet-2tl-607fe-id-s2-560075": {"kind":"door-panel","wiring":"2wire","app":false,"buttons":2,"auth":["card"]},
  "rain-roof-for-keypads-560878": {"kind":"accessory","wiring":"other","app":false,"auth":[],"accessoryFor":"keypad"},
  "reolink-rlk8-820d4-a": {"kind":"kit","mp":8,"night":"ir","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"ik10":false,"channels":8,"poePorts":8,"hdd":"2TB","cams":4},
  "reolink-rlk8-810b4-a-rlk8-800b4": {"kind":"kit","mp":8,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":105,"ik10":false,"channels":8,"poePorts":8,"hdd":"2TB","cams":4},
  "reolink-rlk8-410b4-5mp": {"kind":"kit","mp":5,"night":"ir","range":30,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"ik10":false,"channels":8,"poePorts":8,"hdd":"2TB","cams":4},
  "reolink-rlk8-1200d4-a": {"kind":"kit","mp":12,"night":"color","range":30,"audio":"two-way","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"ik10":false,"channels":8,"poePorts":8,"hdd":"2TB","cams":4},
  "ds-2cd1343g2-liu-2-8mm": {"kind":"turret","mp":4,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":100,"ik10":false},
  "ds-2cd1t47g2-luf-4mm": {"kind":"bullet","mp":4,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":75,"ik10":false},
  "ds-2cd2043g2-iu-2-8mm": {"kind":"bullet","mp":4,"night":"ir","range":40,"audio":"mic","ai":"acusense","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":103,"ik10":false},
  "ds-2cd2047g2h-liu-sl-2-8mm": {"kind":"bullet","mp":4,"night":"hybrid","range":40,"audio":"two-way","ai":"acusense","deter":true,"varifocal":false,"sd":true,"wideSensor":true,"angle":111,"ik10":false},
  "ds-2cd1047g2-luf-2-8mm": {"kind":"bullet","mp":4,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":96,"ik10":false},
  "ds-2cd1043g2-liu-2-8mm": {"kind":"bullet","mp":4,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":100,"ik10":false},
  "ds-2cd1643g2-lizu-2-8-12mm": {"kind":"bullet","mp":4,"night":"hybrid","range":50,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":true,"sd":true,"wideSensor":false,"angle":96,"ik10":false},
  "ds-2cd2t43g2-4li2u-2-8mm": {"kind":"bullet","mp":4,"night":"hybrid","range":80,"audio":"mic","ai":"acusense","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":103,"ik10":false},
  "ds-2cd2t47g2h-li-2-8mm": {"kind":"bullet","mp":4,"night":"hybrid","range":60,"audio":"none","ai":"acusense","deter":false,"varifocal":false,"sd":true,"wideSensor":true,"ik10":false},
  "ds-2cd1743g2-lizu-2-8-12mm": {"kind":"dome","mp":4,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":true,"sd":true,"wideSensor":false,"ik10":false},
  "ds-2cd1143g2-liu-2-8mm": {"kind":"dome","mp":4,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":110,"ik10":true},
  "ds-2cd1347g2-luf-2-8mm": {"kind":"turret","mp":4,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"ik10":false},
  "ds-2cd2143g2-i-2-8mm": {"kind":"dome","mp":4,"night":"ir","range":30,"audio":"none","ai":"acusense","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"ik10":true},
  "ds-2cd2143g2-iu-2-8mm": {"kind":"dome","mp":4,"night":"ir","range":30,"audio":"mic","ai":"acusense","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"ik10":true},
  "ds-2cd2347g1-l-4mm": {"kind":"turret","mp":4,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":true,"angle":94,"ik10":false},
  "ds-2cd1p47g2-luf-2-8mm": {"kind":"pt","mp":4,"night":"color","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":96,"ik10":false},
  "ds-2cd2183g2-iu-2-8mm": {"kind":"dome","mp":8,"night":"ir","range":30,"audio":"mic","ai":"acusense","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":102,"ik10":true},
  "ds-2cd2t87g3-lis2uy-sl-2-8mm": {"kind":"bullet","mp":8,"night":"hybrid","range":60,"audio":"two-way","ai":"acusense","deter":true,"varifocal":false,"sd":true,"wideSensor":true,"ik10":true},
  "ds-2cd1383g0-iuf-2-8mm": {"kind":"turret","mp":8,"night":"ir","range":30,"audio":"mic","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":100,"ik10":false},
  "ds-2cd2955g0-isu-1-05mm": {"kind":"fisheye","mp":5,"night":"ir","range":8,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":180,"ik10":false},
  "ds-2cd1353g0-i-2-8mm": {"kind":"turret","mp":5,"night":"ir","range":30,"audio":"none","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"ik10":false},
  "ds-2cd2387g2h-lisu-sl-2-8mm": {"kind":"turret","mp":8,"night":"hybrid","range":60,"audio":"two-way","ai":"acusense","deter":true,"varifocal":false,"sd":true,"wideSensor":true,"angle":109,"ik10":false},
  "ids-2cd7a46g2-p-izhsy-8-32mm": {"kind":"lpr","mp":4,"night":"ir","range":100,"audio":"none","ai":"none","deter":false,"varifocal":true,"sd":true,"wideSensor":true,"ik10":true},
  "ds-2ce60kf0t-ptlxts-2-8mm": {"kind":"pt","mp":5,"night":"hybrid","range":40,"audio":"two-way","ai":"none","deter":true,"varifocal":false,"sd":false,"wideSensor":false,"angle":105,"ik10":false},
  "ds-2ce10kf0t-lpfs-2-8mm": {"kind":"bullet","mp":5,"night":"hybrid","range":20,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":105,"ik10":false},
  "ds-2ce10kf0t-fs-3-6mm": {"kind":"bullet","mp":5,"night":"color","range":20,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":80,"ik10":false},
  "ds-2ce12kf0t-lfs-2-8mm": {"kind":"bullet","mp":5,"night":"hybrid","range":40,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":105,"ik10":false},
  "ds-2ce70kf0t-lpfs-2-8mm": {"kind":"turret","mp":5,"night":"hybrid","range":20,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"ik10":false},
  "ds-2ce10df0t-pfs-2-8mm": {"kind":"bullet","mp":2,"night":"color","range":20,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"ik10":false},
  "ds-2ce12uf3t-ls-2-8mm": {"kind":"bullet","mp":8,"night":"hybrid","range":40,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"angle":105,"ik10":false},
  "ds-2ce16u1t-itf-3-6mm": {"kind":"bullet","mp":8,"night":"ir","range":30,"audio":"none","ai":"none","deter":false,"varifocal":false,"sd":false,"wideSensor":false,"ik10":false},
  "ds-2cc52h1t-fits-1-1mm": {"kind":"fisheye","mp":5,"night":"ir","range":20,"audio":"mic","ai":"none","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":180,"ik10":false},
  "ch9": {"kind":"wifi-pt","mp":6,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":79,"ik10":false,"wifi":true},
  "ch10": {"kind":"wifi-pt","mp":10,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":83,"ik10":false,"wifi":true},
  "ct3": {"kind":"wifi-bullet","mp":2,"night":"hybrid","range":30,"audio":"two-way","ai":"none","deter":true,"varifocal":false,"sd":true,"wideSensor":false,"angle":85,"ik10":false,"wifi":true},
  "cp3-pro": {"kind":"wifi-pt","mp":3,"night":"ir","range":10,"audio":"two-way","ai":"human","deter":false,"varifocal":false,"sd":true,"wideSensor":false,"angle":360,"ik10":false,"wifi":true},
  "reolink-go-plus": {"kind":"bullet","mp":4,"night":"ir","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"lte":true,"battery":true,"panelIncluded":false},
  "reolink-go-ultra": {"kind":"bullet","mp":8,"night":"ir","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"lte":true,"battery":true,"panelIncluded":false},
  "reolink-go-pt-plus": {"kind":"pt","mp":5,"night":"hybrid","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"lte":true,"battery":true,"panelIncluded":true},
  "reolink-go-pt-ultra": {"kind":"pt","mp":8,"night":"color","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"lte":true,"battery":true,"panelIncluded":true},
  "reolink-duo-2-lte": {"kind":"fisheye","dual":true,"mp":6,"night":"color","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"lte":true,"battery":true,"panelIncluded":false,"angle":180},
  "reolink-trackmix-lte": {"kind":"pt","mp":4,"night":"color","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"lte":true,"battery":true,"panelIncluded":false,"varifocal":true},
  "reolink-trackmix-wired-lte": {"kind":"pt","mp":4,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true,"lte":true,"battery":false,"varifocal":true},
  "reolink-trackmix-lte-plus-solar": {"kind":"pt","mp":4,"night":"color","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"lte":true,"battery":true,"panelIncluded":true,"varifocal":true},
  "reolink-go-ranger-pt": {"kind":"pt","mp":8,"night":"ir","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"lte":true,"battery":true,"panelIncluded":true},
  "reolink-talon-pro": {"kind":"bullet","mp":8,"night":"ir","range":20,"audio":"none","ai":"human-vehicle","sd":true,"solar":false,"lte":true,"battery":true,"panelIncluded":false},
  "reolink-solar-panel-2": {"kind":"accessory","solar":true,"panelIncluded":true},
  "reolink-argus-eco": {"kind":"bullet","mp":3,"night":"ir","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"wifi":true,"battery":true,"panelIncluded":false},
  "reolink-argus-eco-pro": {"kind":"bullet","mp":5,"night":"hybrid","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"wifi":true,"battery":true,"panelIncluded":false},
  "reolink-argus-b330": {"kind":"bullet","mp":5,"night":"hybrid","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"wifi":true,"battery":true,"panelIncluded":false},
  "reolink-argus-track": {"kind":"pt","mp":8,"night":"color","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"wifi":true,"battery":true,"panelIncluded":false,"varifocal":true},
  "reolink-argus-pt-lite": {"kind":"pt","mp":3,"night":"ir","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"solar":true,"wifi":true,"battery":true,"panelIncluded":false},
  "reolink-e1-pro": {"kind":"wifi-pt","mp":4,"night":"ir","range":12,"audio":"two-way","ai":"human","sd":true,"wifi":true},
  "reolink-e330": {"kind":"wifi-pt","mp":5,"night":"ir","range":12,"audio":"two-way","ai":"human","sd":true,"wifi":true},
  "reolink-e1-zoom": {"kind":"wifi-pt","mp":5,"night":"ir","range":12,"audio":"two-way","ai":"human","sd":true,"wifi":true,"varifocal":true},
  "reolink-lumus-e430": {"kind":"wifi-bullet","mp":4,"night":"color","range":10,"audio":"two-way","ai":"human-vehicle","sd":true,"wifi":true,"deter":true},
  "reolink-trackmix-wifi": {"kind":"wifi-pt","mp":8,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true,"wifi":true,"varifocal":true},
  "reolink-e1-outdoor-e540": {"kind":"wifi-pt","mp":5,"night":"hybrid","range":12,"audio":"two-way","ai":"human-vehicle","sd":true,"wifi":true,"varifocal":true},
  "reolink-e1-outdoor-pro-e560": {"kind":"wifi-pt","mp":8,"night":"hybrid","range":12,"audio":"two-way","ai":"human-vehicle","sd":true,"wifi":true,"varifocal":true},
  "reolink-duo-2-wifi": {"kind":"fisheye","dual":true,"mp":8,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true,"wifi":true,"angle":180},
  "reolink-fe-w": {"kind":"fisheye","mp":6,"night":"ir","range":8,"audio":"two-way","ai":"human","sd":true,"wifi":true,"angle":360},
  "reolink-video-doorbell-wifi": {"kind":"door-panel","wiring":"wifi","app":true,"auth":[],"mp":4,"wifi":true,"audio":"two-way"},
  "reolink-cx410": {"kind":"bullet","mp":4,"night":"color","range":20,"audio":"two-way","ai":"human-vehicle","sd":true},
  "reolink-duo-3-poe": {"kind":"fisheye","dual":true,"mp":16,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true,"angle":180},
  "reolink-p327": {"kind":"dome","mp":5,"night":"ir","range":30,"audio":"mic","ai":"human-vehicle","sd":true,"ik10":true},
  "reolink-p330p": {"kind":"pt","mp":8,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true},
  "reolink-p330m": {"kind":"bullet","mp":8,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true,"varifocal":false},
  "reolink-p334": {"kind":"dome","mp":8,"night":"hybrid","range":30,"audio":"mic","ai":"human-vehicle","sd":true,"angle":87},
  "reolink-p337": {"kind":"dome","mp":8,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true,"angle":125},
  "reolink-p330": {"kind":"bullet","mp":8,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true,"angle":105},
  "reolink-trackmix-poe": {"kind":"pt","mp":8,"night":"hybrid","range":15,"audio":"two-way","ai":"human-vehicle","sd":true,"varifocal":true},
  "reolink-p340": {"kind":"bullet","mp":12,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true},
  "reolink-p344": {"kind":"dome","mp":12,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true},
  "reolink-p850": {"kind":"pt","mp":8,"night":"hybrid","range":80,"audio":"two-way","ai":"human-vehicle","sd":true,"varifocal":true},
  "reolink-p430": {"kind":"bullet","mp":8,"night":"hybrid","range":30,"audio":"two-way","ai":"human-vehicle","sd":true,"varifocal":true},
  "reolink-rln8-410": {"kind":"nvr","channels":8,"bays":1,"poePorts":8,"maxMp":16,"ai":"none","hdd":"2TB"},
  "reolink-rln16-410": {"kind":"nvr","channels":16,"bays":1,"poePorts":8,"maxMp":12,"ai":"none"},
  "reolink-nvs16": {"kind":"nvr","channels":16,"bays":1,"poePorts":8,"maxMp":16,"ai":"none","hdd":"4TB"},
  "reolink-nvs36": {"kind":"nvr","channels":36,"bays":2,"poePorts":0,"maxMp":12,"ai":"none"},
  "reolink-nvs12w": {"kind":"nvr","channels":12,"bays":1,"poePorts":0,"maxMp":12,"ai":"none","wifi":true},
  "reolink-home-hub": {"kind":"nvr","channels":8,"bays":0,"poePorts":0,"maxMp":12,"ai":"none","wifi":true},
  "reolink-nvs16-8mb8": {"kind":"kit","mp":8,"night":"ir","range":30,"audio":"none","cams":8,"channels":16,"poePorts":8,"hdd":"4TB"},
  "reolink-nvs16-8md8": {"kind":"kit","mp":8,"night":"ir","range":30,"audio":"none","cams":8,"channels":16,"poePorts":8,"hdd":"4TB"},
  "reolink-nvs16-12mb8": {"kind":"kit","mp":12,"night":"color","range":30,"audio":"two-way","cams":8,"channels":16,"poePorts":8,"hdd":"4TB"},
  "reolink-nvs16-12md8": {"kind":"kit","mp":12,"night":"color","range":30,"audio":"two-way","cams":8,"channels":16,"poePorts":8,"hdd":"4TB"},
  "reolink-b10": {"kind":"accessory","accessoryFor":"reolink-bullet"},
  "reolink-d20": {"kind":"accessory","accessoryFor":"reolink-dome"},
  "dahua-pfb203w": {"kind":"accessory","accessoryFor":"dome-turret"},
};

export const kindLabel: Record<Kind, string> = {
  bullet: "צינור (Bullet)", turret: "טורט (Turret)", dome: "כיפה (Dome)", fisheye: "עין דג", pt: "ממונעת PT", lpr: "זיהוי לוחיות (LPR)", camera: "מצלמה",
  nvr: "מקליט NVR למצלמות IP", dvr: "מקליט DVR היברידי", xvr: "מקליט XVR היברידי", kit: "ערכה מוכנה",
  "intercom-kit": "ערכת אינטרקום", "door-panel": "פנל כניסה", monitor: "מסך פנימי", terminal: "מסוף זיהוי", keypad: "קודן", accessory: "אביזר",
  "wifi-pt": "Wi-Fi ממונעת", "wifi-bullet": "Wi-Fi צינור",
};
export const nightLabel: Record<Night, string> = { ir: "אינפרא-אדום: שחור-לבן בלילה", color: "צבע מלא 24/7 (אור לבן)", hybrid: "היברידי: צבע או אינפרא לפי בחירה" };
export const nightShort: Record<Night, string> = { ir: "אינפרא בלילה", color: "צבע בלילה", hybrid: "צבע/אינפרא" };
export const audioLabel: Record<Audio, string> = { none: "ללא שמע", mic: "מיקרופון", "two-way": "שמע דו-כיווני" };
export const aiLabel: Record<Ai, string> = { none: "זיהוי תנועה רגיל", human: "מסנן אדם", "human-vehicle": "מסנן אדם/רכב", acusense: "AcuSense: אדם/רכב בלי התראות שווא" };

export function attrsOf(p: StoreProduct | string): Attrs {
  const slug = typeof p === "string" ? p : p.slug;
  return storeAttrs[slug] || { kind: "camera" };
}
/** עם או בלי Wi-Fi, במילים, למוצרים שיש להם גרסה אחרת שנראית אותו דבר. נכנס להזמנה לעידן, להודעה ללקוח, לעגלה ולדף המוצר.
 *  6.11.2026: לקוחה שנייה (SC-MVHYE4G8) הזמינה את פנל DS-KV6124 עם Wi-Fi וקיבלה את ה-E1 בלי. wifi:false = כתוב במפורש "בלי". */
export function wifiLabel(p: StoreProduct | string): string {
  const a = attrsOf(p);
  if (a.wifi === false) return "בלי Wi-Fi, רשת קווית בלבד";
  return a.wifi || a.wiring === "wifi" || a.kind === "wifi-pt" || a.kind === "wifi-bullet" ? "עם Wi-Fi" : "";
}
export const CAMERA_KINDS: Kind[] = ["bullet", "turret", "dome", "fisheye", "pt", "lpr", "camera", "wifi-pt", "wifi-bullet"];
export const isCamera = (a: Attrs) => CAMERA_KINDS.includes(a.kind);
export const isRecorder = (a: Attrs) => ["nvr", "dvr", "xvr"].includes(a.kind);
export const mpLabel = (mp?: number) =>
  !mp ? "" : mp >= 12 ? `${mp}MP 4K+` : mp >= 8 ? "8MP 4K" : mp === 6 ? "6MP" : mp === 5 ? "5MP" : mp === 4 ? "4MP" : mp === 3 ? "3MP 2K" : `${mp}MP`;

/** שורת "מתאים ל" קצרה לכרטיס, לפי סוג ומאפיינים */
export function fitLine(p: StoreProduct): string {
  const a = attrsOf(p);
  if (a.solar && a.kind === "accessory") return "טעינה רציפה לכל מצלמת סוללה של Reolink";
  if (a.battery && a.lte) return a.kind === "pt" ? "אתר בנייה, מגרש או שטח בלי חשמל: כיסוי רחב במצלמה אחת" : a.kind === "fisheye" ? "חזית שלמה של אתר או מגרש בלי חשמל" : "אתר בנייה, מכולה, שער או שטח בלי חשמל ואינטרנט";
  if (a.lte && !a.battery) return "מקום עם חשמל ובלי אינטרנט: אתר בנייה, מחסן, חניון, משק";
  if (a.battery && a.wifi) return a.kind === "pt" ? "חצר או גינה בלי כבל חשמל, בטווח ה-Wi-Fi של הבית" : "נקודה בבית בלי כבל חשמל: מרפסת, כניסה, מחסן בחצר";
  switch (a.kind) {
    case "bullet":
      if (a.varifocal) return "מרחקים משתנים: שער, כניסה רחוקה, חניון";
      if ((a.range || 0) >= 60) return "שטח גדול: מגרש, חצר ארוכה, מחסן חיצוני";
      if (a.deter) return "אזור רגיש שצריך הרתעה: חניה, מחסן, דלת אחורית";
      return "חוץ: חצר, חניה, קו גדר";
    case "turret": return a.ik10 ? "כניסות ומעברים ציבוריים" : "כניסה לבית, חצר קדמית, חלל פנימי";
    case "dome": return a.ik10 ? "תקרה במקום ציבורי: חדר מדרגות, לובי, חנות" : "תקרת פנים: משרד, חנות, מסדרון";
    case "fisheye": return a.dual ? "חזית רחבה בחוץ במצלמה אחת: חצר, חניה, מגרש" : "חלל שלם במצלמה אחת: חנות, משרד פתוח, אולם";
    case "pt": return "כיוון מרחוק: חצר גדולה, מחסן, מגרש";
    case "lpr": return "חניון, שער ומחסום: קריאת לוחיות רישוי";
    case "wifi-pt":
      if (/חיצונית/.test(p.title)) return "חצר של בית פרטי בלי כבלים, חשמל בלבד";
      return a.varifocal ? "חלל פנימי גדול: חנות, משרד, אולם" : "פנים הבית: סלון, חדר ילדים, חיות מחמד";
    case "wifi-bullet": return "נקודה אחת בחוץ בלי מקליט, חשמל בלבד";
    case "nvr":
      // Home Hub ו-NVS12W: מקליטים למצלמות Wi-Fi, בלי כבל רשת למצלמה ובלי מתג
      if (a.wifi) return `עד ${a.channels} מצלמות Wi-Fi של Reolink, בלי מתג`;
      return a.poePorts ? `עד ${a.channels} מצלמות IP, בלי מתג נפרד` : `עד ${a.channels} מצלמות IP (נדרש מתג PoE)`;
    case "dvr": case "xvr": return `שדרוג מערכת קואקס קיימת, עד ${a.channels} מצלמות`;
    case "kit": return `${(a.cams || 4) >= 8 ? "בית גדול או עסק" : "בית או עסק קטן"}: ${a.cams || 4} מצלמות, מקליט ודיסק, מוכן להתקנה`;
    case "intercom-kit": return a.wiring === "ip" ? "בית פרטי חדש: תשתית רשת, מענה מהנייד" : a.wiring === "hybrid" ? "בית פרטי: 2 גידים קיימים + מענה מהנייד" : a.wiring === "4wire" ? "החלפת אינטרקום ישן: 4 גידים קיימים" : "החלפת אינטרקום ישן: אותם 2 גידים";
    case "door-panel": return (a.buttons || 1) >= 4 || /821|T5/.test(p.model) ? "בניין משותף" : (a.buttons || 1) === 2 ? "בית דו-משפחתי" : "בית פרטי";
    case "monitor": return "מסך נוסף לדירה או להחלפה";
    case "terminal": return a.auth?.includes("face") ? "עסק: כניסת עובדים ונוכחות בזיהוי פנים" : "עסק: דלת עובדים באצבע, כרטיס או קוד";
    case "keypad": return "שער או דלת: קוד ותג, עמיד לחוץ";
    case "accessory":
      switch (a.accessoryFor) {
        case "reolink-bullet": return "מצלמות צינור של Reolink, להסתרת חיבור הכבל ולהגנה מגשם";
        case "reolink-dome": return "מצלמות כיפה של Reolink, להסתרת חיבור הכבל ולהגנה מגשם";
        case "dome-turret": return "מצלמות כיפה וטורט על קיר: המצלמה בולטת מהקיר והכבל עובר בתוך הזרוע";
        case "keypad": return "משלים לקודן חיצוני: הגנה מגשם ושמש";
        default: return "אביזר התקנה";
      }
    default: return "";
  }
}

/** תווית הסוג לטקסטים בדף (שורה מעל הכותרת, "בקצרה", טבלת השוואה, הידע של טל).
 *  Home Hub ו-NVS12W נשארים kind "nvr": kindLabel נכנס ל-<title> של דף המוצר ולא משנים אותו (תוכנית IA, תיקון ביקורת 4). */
export function kindText(a: Attrs): string {
  if (a.kind === "nvr" && a.wifi) return a.bays === 0 ? "רכזת הקלטה למצלמות Wi-Fi" : "מקליט NVR למצלמות Wi-Fi";
  if (a.kind === "fisheye" && a.dual) return `פנורמית, שתי עדשות ${a.angle || 180}°`;
  if (a.kind === "fisheye" && a.angle) return `עין דג ${a.angle}°`;
  return kindLabel[a.kind];
}

// דף מצלמת ההרתעה (Deterrence): דף הנחיתה של המודעה המנצחת במטא. לא מקבל משלים חדש.
const CAMPAIGN_SLUG = "ds-2cd2047g2h-liu-sl-2-8mm";
// קופסאות חיבורים של Reolink: B10 לצינורות PoE ו-D20 לכיפות (תוכנית IA, סעיף 6.5).
// P330 לא ברשימת הדגמים במפרט של B10, ולכן היא לא כאן עד שעידן מאשר התאמה.
const B10_FOR = new Set(["reolink-cx410", "reolink-p340", "reolink-p430"]);
const D20_FOR = new Set(["reolink-p334", "reolink-p337", "reolink-p344"]);
// זרוע PFB203W לכיפות וטורטים של Hikvision ו-Uniview [לבדיקה מול עידן: התאמה לכל דגם]
const PFB203W_BRANDS = new Set(["Hikvision", "HiWatch by Hikvision", "Uniview"]);
const PFB203W_VERIFIED = false;
// מקליט היברידי מאותו יצרן למצלמה אנלוגית. המקליטים בקטלוג מקליטים עד 5MP Lite, ולכן לא למצלמות 4K (8MP).
const DVR_BY_BRAND: Record<string, string[]> = {
  Hikvision: ["ids-7204hqhi-m1-xt", "ids-7208hqhi-m1-xt"],
  Uniview: ["xvr301-04g3", "xvr301-08g3"],
};

/** מפת המשלימים המפורשת לדף המוצר (תוכנית IA 9.10.2026, סעיף 6.5). מוצגת לפני הבחירה האוטומטית מאותה קטגוריה.
 *  only: רק הרשימה, בלי השלמה אוטומטית. ברכזות Wi-Fi ההשלמה האוטומטית הייתה מציגה מצלמות Tenda, שלא עובדות איתן. */
export function complementsOf(p: StoreProduct): { slugs: string[]; only: boolean } {
  const a = attrsOf(p);
  const list = (slugs: string[], only = false) => ({ slugs: slugs.filter((s) => s !== p.slug), only });
  if (p.slug === CAMPAIGN_SLUG) return list([]);
  // Argus: פאנל סולארי ורכזת
  if (a.battery && a.wifi) return list(["reolink-solar-panel-2", "reolink-home-hub"], true); // only: אחרת ההשלמה האוטומטית מ-wifi מוסיפה מצלמות Tenda
  // Home Hub ו-NVS12W: רק Argus B330 (Reolink: "Home Hub Compatibility: YES"). Argus 3E ירדה מהאתר 22.10.2026 (עידן: "לא קיימים"). שאר ה-Argus וה-E1 אחרי אישור עידן
  if (isRecorder(a) && a.wifi) return list(["reolink-argus-b330"], true);
  // Go ו-TrackMix LTE בלי פאנל בקופסה: Solar Panel 2 (הדגמים ברשימת ההתאמה שלו)
  if (a.lte && a.battery && a.solar && !a.panelIncluded) return list(["reolink-solar-panel-2"]);
  if (B10_FOR.has(p.slug)) return list(["reolink-b10"]);
  if (D20_FOR.has(p.slug)) return list(["reolink-d20"]);
  // זרוע Dahua על כיפות של יצרן אחר: ההתאמה לא מאומתת (ייתכן שצריך פלטת מתאם). כבוי עד אישור עידן (9.10.2026)
  if (PFB203W_VERIFIED && p.category === "ip" && PFB203W_BRANDS.has(p.brand) && (a.kind === "dome" || a.kind === "turret")) return list(["dahua-pfb203w"]);
  if (p.category === "analog" && isCamera(a) && (a.mp || 0) <= 5) return list(DVR_BY_BRAND[p.brand] || []);
  return list([]);
}

/** רמת המוצר בתוך הסוג שלו, לצורך תצוגת "בסיסי / משודרג / פרימיום" */
export function tierOf(p: StoreProduct): "basic" | "plus" | "pro" {
  const a = attrsOf(p);
  if (isCamera(a)) {
    if (a.battery) return (a.mp || 0) >= 8 || a.varifocal ? "pro" : (a.mp || 0) >= 5 ? "plus" : "basic";
    if (a.deter || ((a.mp || 0) >= 8 && a.wideSensor) || a.kind === "lpr") return "pro";
    if (a.wideSensor || a.night === "color" || a.varifocal || (a.mp || 0) >= 8) return "plus";
    return "basic";
  }
  return "plus";
}
export const tierLabel = { basic: "בסיסי", plus: "משודרג", pro: "פרימיום" } as const;

export function productsByKind(kind: Kind) { return storeProducts.filter((p) => attrsOf(p).kind === kind); }
