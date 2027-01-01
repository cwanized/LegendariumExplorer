import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import ts from 'typescript'

const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url))

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (await Promise.all(entries.map(async (entry) => {
    const file = path.join(directory, entry.name)
    return entry.isDirectory() ? sourceFiles(file) : [file]
  }))).flat()
}

function owner(file) {
  const relative = path.relative(sourceRoot, file).split(path.sep)
  if (relative[0] === 'Preview3App.tsx' || relative[0] === 'Preview3App.css' || relative[0] === 'preview3') return 'preview3'
  if (relative[0] === 'Preview4App.tsx' || relative[0] === 'Preview4App.css' || relative[0] === 'preview4') return 'preview4'
  if (relative[0] === 'tree' || relative[0] === 'ui' || relative[0] === 'math') return 'shared'
  return null
}

function imports(file, content) {
  if (file.endsWith('.css')) return [...content.matchAll(/@import\s+['"]([^'"]+)['"]/g)].map((match) => match[1])
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true)
  const references = []
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      references.push(node.moduleSpecifier.text)
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
      references.push(node.arguments[0].text)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return references
}

test('preview controllers and shared modules respect the import boundary', async () => {
  const allFiles = await sourceFiles(sourceRoot)
  const files = allFiles.filter((file) => /\.(ts|tsx|css)$/.test(file))
  const fileSet = new Set(allFiles)
  const dependencies = new Map()
  for (const file of files) {
    const references = []
    for (const reference of imports(file, await readFile(file, 'utf8'))) {
      if (!reference.startsWith('.')) continue
      const target = path.resolve(path.dirname(file), reference.split('?')[0])
      const resolved = [target, `${target}.ts`, `${target}.tsx`, path.join(target, 'index.ts'), path.join(target, 'index.tsx')].find((candidate) => fileSet.has(candidate))
      assert.ok(resolved, `Unresolved internal import: ${path.relative(sourceRoot, file)} -> ${reference}`)
      references.push(resolved)
    }
    dependencies.set(file, references)
  }
  for (const file of files) {
    const from = owner(file)
    if (!from) continue
    const visited = new Set()
    const pending = [...dependencies.get(file)]
    while (pending.length) {
      const dependency = pending.pop()
      if (visited.has(dependency)) continue
      visited.add(dependency)
      const to = owner(dependency)
      assert.ok(to !== 'preview3' && to !== 'preview4' || to === from, `${from} must not depend on ${to}: ${path.relative(sourceRoot, file)} -> ${path.relative(sourceRoot, dependency)}`)
      pending.push(...dependencies.get(dependency) ?? [])
    }
  }
})

test('shared rendering and styles contain no preview-specific switches or tokens', async () => {
  for (const file of await sourceFiles(sourceRoot)) {
    if (owner(file) !== 'shared') continue
    const content = await readFile(file, 'utf8')
    assert.doesNotMatch(content, /\b(?:isPreview[34]|Preview[34]App)\b|(?:--|\.)preview[34]-|data-preview[34]-/, path.relative(sourceRoot, file))
  }
})
