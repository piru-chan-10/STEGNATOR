/**
 * @Author  : piru_chann :)
 * @Context : Base steganography library implementation
 */

import fs from "node:fs";
import { PNG } from "pngjs";
import sharp from "sharp";


class STEGNATOR {

    /**
     * Convert any supported image into PNG.
     * @param {string} name
     * @returns {Promise<string>}
     */
    static async convertToPNG(name) {
        const buffer = fs.readFileSync(name);
        const converted = await sharp(buffer)
            .png()
            .toBuffer();
        const first_name = name.substring(
            0,
            name.lastIndexOf(".")
        );
        const converted_name = `${first_name}_converted.png`;
        fs.writeFileSync(converted_name, converted);
        console.log("Wrote:", converted_name);
        return converted_name;
    }

    /**
     * Embed a message into an image.
     * @param {string} name
     * @param {string} message
     */
    static async stegnateImage(name, message) {
        const encoder = new TextEncoder();
        // Convert message into binary payload
        const createPayload = (msg) => {
            const bytes = encoder.encode(msg);
            const payload = [];
            for (const byte of bytes) {
                const binary = byte
                    .toString(2)
                    .padStart(8, "0");
                payload.push(...binary.split("").map(Number));
            }
            // Null terminator
            payload.push(...Array(8).fill(0));
            return payload;
        };
        // Prepare image
        let fileName;
        if (name.toLowerCase().endsWith(".png")) {
            fileName = name;
        }
        else {
            fileName = await STEGNATOR.convertToPNG(name);
        }
        // Read PNG
        const buffer = fs.readFileSync(fileName);
        const info = PNG.sync.read(buffer);
        const { width, height } = info;
        const imgArray = info.data;
        const payload = createPayload(message);
        // RGB capacity (excluding alpha)
        const capacity = width * height * 3;
        if (payload.length > capacity) {
            throw new Error("Message is too large for this image!");
        }
        // Embed message into RGB channels
        let payloadIndex = 0;
        for (let i = 0; i < imgArray.length && payloadIndex < payload.length; i++) {
            // Skip alpha channel
            if ((i + 1) % 4 === 0) continue;
            imgArray[i] = (imgArray[i] & ~1) | payload[payloadIndex];
            payloadIndex++;
        }
        // Rebuild PNG
        const png = new PNG({
            width,
            height
        });
        png.data = Buffer.from(imgArray);
        const output = PNG.sync.write(png);
        fs.writeFileSync(fileName, output);
        console.log(`Successfully embedded message into ${fileName}`);
        return fileName;
    }

    /**
     * Decode a message from an image.
     * @param {string} name
     * @returns {string}
     */
    static decodeImage(name) {
        const readBuffer = fs.readFileSync(name);
        const info = PNG.sync.read(readBuffer);
        const arr = info.data;
        const temp = [];
        let byte = [];
        // Extract LSB from RGB channels
        for (let i = 0; i < arr.length; i++) {
            // Skip alpha channel
            if ((i + 1) % 4 === 0) continue;
            byte.push(arr[i] & 1);
            // Collect 8 bits
            if (byte.length === 8) {
                // Null terminator
                if (byte.every(val => val === 0)) break;
                const binary = byte.join("");
                temp.push(parseInt(binary, 2));
                byte = [];
            }
        }
        // Decode UTF-8
        return new TextDecoder("utf-8").decode(
            new Uint8Array(temp)
        );
    }
}


export { STEGNATOR };
