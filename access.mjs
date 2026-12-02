import {createHash,timingSafeEqual} from 'node:crypto';
const digest=value=>createHash('sha256').update(value).digest();
export function createAccess(password,{limit=12,windowMs=60000,now=Date.now}={}){
 const expected=digest(`workspace:${password}`);let reset=0,count=0;
 return {authorized(header){if(!password||typeof header!=='string'||!header.startsWith('Basic '))return false;return timingSafeEqual(expected,digest(Buffer.from(header.slice(6),'base64')))},take(){const time=now();if(time>=reset){reset=time+windowMs;count=0}if(count>=limit)return false;count++;return true}};
}
