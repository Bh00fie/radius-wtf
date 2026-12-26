import { LAUNCH_DATE } from "./constants";
import { THINGS } from "./things";

const [year, month, day] = LAUNCH_DATE.split("-").map(Number);

/**
 * Puts today's two colours on <html> before anything is painted. The date is the
 * player's own, so the server cannot know it and React would be a flash too
 * late. It has to agree with dayIndexFor() and thingForDay(), and
 * things.test.ts checks that it does.
 */
export const FIRST_PAINT_SCRIPT = `(function(){
var t=${JSON.stringify(THINGS.map((thing) => [thing.bg, thing.ink]))},d=new Date(),n=t.length,
i=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(${year},${month - 1},${day}))/864e5),
c=t[(i%n+n)%n],r=document.documentElement,m=document.createElement("meta");
r.style.setProperty("--bg",c[0]);r.style.setProperty("--ink",c[1]);
m.name="theme-color";m.content=c[0];document.head.appendChild(m);
})()`;
