const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync(__dirname + "/worker.js", "utf8")
    .replace(/^import .*;$/m, "")
    .replace("export class VideoSlot", "this.VideoSlot = class VideoSlot")
    .replace("export default", "this.worker =");
let now = Date.parse("2026-12-01T12:00:00Z");
const calls = [];
const ctx = vm.createContext({
    WorkflowEntrypoint: class { env = {} },
    Date: class extends Date { static now() { return now; } },
    fetch: async (url, req) => { calls.push([url.split("/").at(-2), JSON.parse(req.body), now]); return {ok: true}; },
});
vm.runInContext(source, ctx);
const step = {
    do: async (name, ...args) => args.at(-1)(),
    sleepUntil: async (name, date) => { now = +date; },
};
const run = instanceId => new ctx.VideoSlot().run({instanceId}, step);
(async () => {
    await assert.rejects(run("2027-02-30-0800"));
    await assert.rejects(run("2027-01-01-2400"));
    await assert.rejects(run("2026-11-30-0800"));
    assert.equal(calls.length, 0);
    await run("2027-01-01-0800");
    assert.deepEqual(calls, [["hulk-senang-homes-videos.yml", {ref: "main", inputs: {video_slot: "2027-01-01T08:00"}}, Date.parse("2026-12-31T23:58:00Z")]]);
    calls.length = 0;
    await ctx.worker.scheduled({cron:"30 12 * * *"}, {});
    assert.deepEqual(calls[0].slice(0, 2), ["hulk-senang-homes-videos.yml", {ref:"main"}]);
    console.log("Cloud dispatch simulation passed");
})();
