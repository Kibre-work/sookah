import { hashPassword, verifyPassword } from "../src/features/auth/password.js";

const hash = await hashPassword("MyTestPassword123");
console.log("stored value looks like:", hash.slice(0, 20) + "...");
console.log("right password:", await verifyPassword("MyTestPassword123", hash));
console.log("wrong password:", await verifyPassword("somethingelse", hash));