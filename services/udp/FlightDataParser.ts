import { FlightData, Packet1, Packet2, Packet3 } from "./FlightDataInterface";
import JSON_SCHEMA from "./dynon_schema.json" with { type: "json" };

type DynonDataType = '1' | '2' | '3';

type PacketMap = {
    "1": Packet1;
    "2": Packet2;
    "3": Packet3;
};

//types number, string, and boolean are used for successfully parsed values.
//null is if the number is not present.
//"skip" if the value won't be included in the Interface
type parsedValue = string | number | boolean | null | "skip";

export function parseFlightPacket(buf: Buffer): FlightData | null {
    try {
        const parsedFlightData = {
            types_present: 0,
        };

        const text = buf.toString("ascii");

        // Split on line ending (CR + NL only); remove empty lines (since the last line will be empty).
        const lines = text.split(/\r\n/).filter((l) => l.trim().length > 0);

        //const decodedPacket = {};
        
        for (const line of lines) {
            if (line[0] !== "!") continue;//first char must be '!'

            const rawDataType = Number(line[1]);//the 2nd char is the data type, which is either 1, 2, or 3
            if (![1, 2, 3].includes(rawDataType)) continue;//only 1, 2, 3 valid
            const dataType: DynonDataType =
                (rawDataType == 1)? '1' :
                (rawDataType == 2)? '2' :
                '3';
            
            
            

            //add the correct data type flag to the types_present variable
            //types present is a binary number representing packet types present. msb is packet 3, lsb is packet 2.
            //example: Packets 2 and 3 present, types_present = 0b110
            parsedFlightData.types_present += 0b1 << (rawDataType - 1);

            //const body = line.slice(2); // everything after "!1"

            parsedFlightData[dataType] = decodeData(dataType, line);

        }

        return parsedFlightData as FlightData;
    } catch (e) {
        return null;
    }
}

function decodeData<T extends DynonDataType>(dataType: T, data: string): PacketMap[T] {
    const fields = JSON_SCHEMA[dataType];

    //figure out what the heck this does
    const decodedData: Record<string, any> = {};
    let cursor = 0;

    for (const field of fields) {
        if (field.type === "const" || field.type === "checksum") {
            // skip over width but do NOT include in output
            cursor += field.width;
            continue;
        }

        const raw = data.slice(cursor, cursor + field.width);
        cursor += field.width;

        const parsed = parseValue(raw, field);
        if (parsed === 'skip') continue;
        
        decodedData[field.name] = parsed;
    }
  return decodedData as PacketMap[T];
}

//Reads exactly N ASCII chars from buffer, returns as string
//function readAscii(buf: Buffer, start: number, width: number): string {
//  return buf.subarray(start, start + width).toString("ascii");
//}

/**
 * Convert ASCII substring to a number depending on type.
 * SCALE IS NOT APPLIED HERE — you fill that in.
 */
function parseValue(valueStr: string, field: any): parsedValue {
  const { type } = field;//extract type from the json field.

  switch (type) {
    case "unsigned": {
        if (valueStr[0] === 'X') return null;

        const { scale } = field;
        const n = parseInt(valueStr, 10);
        return isNaN(n) ? null : n/scale;
    }

    case "signed": {
        if (valueStr[0] === 'X') return null;

        const { scale } = field;
        const sign = (valueStr[0] == '-') ? -1 : 1;//sign is +1 or -1 depending on the first char being + or -
        const n = parseInt(valueStr.slice(1), 10);
        return isNaN(n) ? null : n/scale * sign;
    }

    case "time": {
        // you can fill this in (UNIX ms? microseconds? etc.)
        //const n = parseInt(valueStr, 10);
        //return isNaN(n) ? null : n;

        //skip for now
        return null;
    }

    case "string": {
        return valueStr;
    }

    case "gp_input": {
        if (valueStr[0] === 'X') return null;
        // you can expand this as needed
        //return parseInt(valueStr, 10);

        //skip for now
        return null;
    }

    case "bool": {
        return valueStr === "1";
    }

    case "const": {
        return 'skip';
    }

    case "checksum": {
        return 'skip';
    }

    default:
        throw new Error("Unknown type: " + type);
  }
}

