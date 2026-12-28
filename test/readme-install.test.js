// Check the copyable install commands without fetching anything during CI.
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const { test } = require("node:test")
const pkg = require("../package.json")

const guide = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8")
const archive = /^npm install https:\/\/github\.com\/vehiclesdb\/make-model-dropdown\/archive\/([a-f0-9]{40})\.tar\.gz$/m

test("the guide pins one build across npm, both script builds and the Rails module", () => {
  const revision = guide.match(archive)?.[1]
  const root = revision
    ? "https://cdn.jsdelivr.net/gh/vehiclesdb/make-model-dropdown@" + revision
    : "https://cdn.jsdelivr.net/npm/make-model-dropdown@" + pkg.version
  const install = guide.match(/^npm install .+$/gm) || []
  assert.deepEqual(install, [revision ? guide.match(archive)[0] : "npm install make-model-dropdown@" + pkg.version])

  const scripts = [...guide.matchAll(/<script src="([^"]*make-model-dropdown[^"]*)"/g)].map(match => match[1])
  assert.ok(scripts.length > 0)
  assert.deepEqual(new Set(scripts), new Set([root + "/" + pkg.main, root + "/make-model-dropdown.min.js"]))
  const rails = guide.match(/^pin "make-model-dropdown", to: "([^"]+)"$/m)
  assert.equal(rails?.[1], root + "/" + pkg.module)
})
