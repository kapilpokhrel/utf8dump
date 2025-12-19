export const SHIFT: { [key: string]: number } = {
    InCB: 0,
    GCB: 4,
    WB: 12,
    SB: 20,

    Gr_Base: 24,
    Gr_Ext: 25,
    Emoji: 26,
    EPres: 27,
    EMod: 28,
    EBase: 29,
    EComp: 30,
    ExtPict: 31,
};

export const MASK: { [key: string]: number } = {
    InCB: 0x0F << SHIFT.InCB,
    GCB: 0xFF << SHIFT.GCB,
    WB: 0xFF << SHIFT.WB,
    SB: 0x0F << SHIFT.SB,

    Gr_Base: 1 << SHIFT.Gr_Base,
    Gr_Ext: 1 << SHIFT.Gr_Ext,
    Emoji: 1 << SHIFT.Emoji,
    EPres: 1 << SHIFT.EPres,
    EMod: 1 << SHIFT.EMod,
    EBase: 1 << SHIFT.EBase,
    EComp: 1 << SHIFT.EComp,
    ExtPict: 1 << SHIFT.ExtPict,
};

export const InCB: { [key: string]: number } = {
    None: 0,
    Consonant: 1,
    Extend: 2,
    Linker: 3,
};


export const GCB: { [key: string]: number } = {
    CN: 0,
    CR: 1,
    LF: 2,
    EX: 3,
    ZWJ: 4,
    RI: 5,
    PP: 6,

    L: 7,
    V: 8,
    T: 9,
    LV: 10,
    LVT: 11,

    EB: 12,
    EBG: 13,
    EM: 14,
    GAZ: 15,
    SM: 16,

    XX: 255, // optional sentinel
};


export const WB: { [key: string]: number } = {
    CR: 0,
    LF: 1,
    NL: 2,

    EX: 3,
    Extend: 4,
    ZWJ: 5,

    RI: 6,
    WSegSpace: 7,

    FO: 8,
    GAZ: 9,

    LE: 10,
    HL: 11,
    KA: 12,

    MB: 13,
    ML: 14,
    MN: 15,

    DQ: 16,
    SQ: 17,

    NU: 18,
    EB: 19,
    EBG: 20,
    EM: 21,

    XX: 255,
};


export const SB: { [key: string]: number } = {
    AT: 0,
    CL: 1,
    CR: 2,
    EX: 3,
    FO: 4,

    LE: 5,
    LF: 6,
    LO: 7,

    NU: 8,
    SC: 9,
    SE: 10,
    SP: 11,
    ST: 12,

    UP: 13,
    XX: 15,
};


export function packSegProps({
    incb = 0,
    gcb = 0,
    wb = 0,
    sb = 0,

    Gr_Base = false,
    Gr_Ext = false,
    Emoji = false,
    EPres = false,
    EMod = false,
    EBase = false,
    EComp = false,
    ExtPict = false,
}) {
    let v = 0;

    v |= (incb & 0x0F) << SHIFT.InCB;
    v |= (gcb & 0xFF) << SHIFT.GCB;
    v |= (wb & 0xFF) << SHIFT.WB;
    v |= (sb & 0x0F) << SHIFT.SB;

    if (Gr_Base) v |= MASK.Gr_Base;
    if (Gr_Ext) v |= MASK.Gr_Ext;
    if (Emoji) v |= MASK.Emoji;
    if (EPres) v |= MASK.EPres;
    if (EMod) v |= MASK.EMod;
    if (EBase) v |= MASK.EBase;
    if (EComp) v |= MASK.EComp;
    if (ExtPict) v |= MASK.ExtPict;

    return v >>> 0; // ensure uint32
}

export function getInCB(v: number) {
    return (v >>> SHIFT.InCB) & 0x0F;
}

export function getGCB(v: number) {
    return (v >>> SHIFT.GCB) & 0xFF;
}

export function getWB(v: number) {
    return (v >>> SHIFT.WB) & 0xFF;
}

export function getSB(v: number) {
    return (v >>> SHIFT.SB) & 0x0F;
}

// booleans
export const hasGrBase = (v: number): boolean => !!(v & MASK.Gr_Base);
export const hasGrExt = (v: number): boolean => !!(v & MASK.Gr_Ext);
export const isEmoji = (v: number): boolean => !!(v & MASK.Emoji);
export const isEPres = (v: number): boolean => !!(v & MASK.EPres);
export const isEMod = (v: number): boolean => !!(v & MASK.EMod);
export const isEBase = (v: number): boolean => !!(v & MASK.EBase);
export const isEComp = (v: number): boolean => !!(v & MASK.EComp);
export const isExtPict = (v: number): boolean => !!(v & MASK.ExtPict);
