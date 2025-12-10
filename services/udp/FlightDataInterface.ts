export interface FlightData {
    //binary number representing packet types present. msb is packet 3, lsb is packet 2.
    //example: Packets 2 and 3 present, types_present = 0b110
    types_present: number;
    "1": Packet1 | null;
    "2": Packet2 | null;
    "3": Packet3 | null;
}

export interface Packet1 {
    //"System Time":    number | null;
    "Pitch":          number | null;
    "Roll":           number | null;
    "Heading":        number | null;
    "Airspeed":       number | null;
    "Pressure Alt":   number | null;
    "Turn Rate":      number | null;
    "Lat Accel":      number | null;
    "Vert Accel":     number | null;
    "AOA":            number | null;
    "Vert Speed":     number | null;
    "OAT":            number | null;
    "True Airspeed":  number | null;
    "Baro":           number | null;
    "Density Alt":    number | null;
    "Wind Dir":       number | null;
    "Wind Spd":       number | null;
}

export interface Packet2 {
    //"System Time":        number | null;
    "Heading Bug":        number | null;
    "Alt Bug":            number | null;
    "Airspeed Bug":       number | null;
    "VS Bug":             number | null;
    "Course":             number | null;
    "CDI Type":           number | null;
    "CDI Port":           number | null;
    "CDI Scale":          number | null;
    "CDI Deflect":        number | null;
    "Glideslope":         number | null;
    "AP Engaged":         number | null;
    "AP Roll Mode":       number | null;
    "AP Pitch Mode":      number | null;
    "AP Roll Force":      number | null;
    "AP Roll Pos":        number | null;
    "AP Roll Slip":       boolean | null;
    "AP Pitch Force":     number | null;
    "AP Pitch Pos":       number | null;
    "AP Pitch Slip":      boolean | null;
    "AP Yaw Force":       number | null;
    "AP Yaw Pos":         number | null;
    "AP Yaw Slip":        boolean | null;
    "Transponder Stat":   number | null;
    "Transponder Reply":  boolean | null;
    "Transponder Ident":  boolean | null;
    "Transponder Code":   number | null;
}

export interface Packet3 {
    //"System Time":    number | null;
    "Oil Press":      number | null;
    "Oil Temp":       number | null;
    "RPM L":          number | null;
    "RPM R":          number | null;
    "MAP":            number | null;
    "Fuel Flow 1":    number | null;
    "Fuel Flow 2":    number | null;
    "Fuel Press":     number | null;
    "Fuel L":         number | null;
    "Fuel R":         number | null;
    "Fuel Rem":       number | null;
    "Volts 1":        number | null;
    "Volts 2":        number | null;
    "Amps":           number | null;
    "Hobbs":          number | null;
    "Tach":           number | null;
    "TC1":            number | null;
    "TC2":            number | null;
    "TC3":            number | null;
    "TC4":            number | null;
    "TC5":            number | null;
    "TC6":            number | null;
    "TC7":            number | null;
    "TC8":            number | null;
    "TC9":            number | null;
    "TC10":           number | null;
    "TC11":           number | null;
    "TC12":           number | null;
    "TC13":           number | null;
    "TC14":           number | null;
    "GP1":            number | null;
    "GP2":            number | null;
    "GP3":            number | null;
    "GP4":            number | null;
    "GP5":            number | null;
    "GP6":            number | null;
    "GP7":            number | null;
    "GP8":            number | null;
    "GP9":            number | null;
    "GP10":           number | null;
    "GP11":           number | null;
    "GP12":           number | null;
    "GP13":           number | null;
    "Pct Power":      number | null;
    "Lean State":     number | null;
}
