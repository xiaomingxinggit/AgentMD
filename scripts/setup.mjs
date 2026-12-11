import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scaffold = fileURLToPath(new URL('../', import.meta.url))
const generated = new Set([
  '.git', '.vite', '.cache', '.turbo', 'node_modules', 'dist', 'dist-electron', 'out',
  'release', 'artifacts', 'coverage', 'playwright-report', 'test-results', '.DS_Store', 'Thumbs.db',
])
const blockStart = '<!-- personalai:start -->'
const blockEnd = '<!-- personalai:end -->'
const guide = '.agents/PERSONALAI.md'
const usage = '用法\n  node scripts/setup.mjs new <目录>\n  node scripts/setup.mjs import <目录>'

function stat(filename) {
  const info = fs.lstatSync(filename, { throwIfNoEntry: false })
  if (info?.isSymbolicLink()) throw new Error('路径含符号链接或目录联接 ' + filename)
  return info
}

function directoryExists(directory, checked = new Map()) {
  if (checked.has(directory)) return checked.get(directory)
  const parent = path.dirname(directory)
  if (directory !== parent) directoryExists(parent, checked)
  const info = stat(directory)
  if (info && !info.isDirectory()) throw new Error('目录路径被文件占用 ' + directory)
  checked.set(directory, Boolean(info))
  return Boolean(info)
}

function makeOutputDirectory(directory, target, created) {
  const info = stat(directory)
  if (info?.isDirectory()) return
  if (info || !isInside(target, directory) || directory === target) {
    throw new Error('无法写入目标目录 ' + directory)
  }
  makeOutputDirectory(path.dirname(directory), target, created)
  fs.mkdirSync(directory)
  created.push(directory)
}

function isInside(base, filename) {
  const relative = path.relative(base, filename)
  return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)
}

function fileContents(filename) {
  const info = stat(filename)
  if (!info) return null
  if (!info.isFile()) throw new Error('需要普通文件 ' + filename)
  return fs.readFileSync(filename)
}

function listFiles(source, destination, excluded = new Set()) {
  const files = []
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue
    const from = path.join(source, entry.name)
    const to = path.join(destination, entry.name)
    if (entry.isDirectory()) {
      files.push(...listFiles(from, to, excluded))
    } else if (entry.isFile()) {
      files.push({ from, to })
    } else {
      throw new Error('脚手架包含非普通文件 ' + from)
    }
  }
  return files
}

function copiesFor(mode) {
  const skills = path.join('.agents', 'skills')
  const files = [
    ...listFiles(path.join(scaffold, skills), skills),
    ...listFiles(path.join(scaffold, 'workflows'), 'workflows'),
    { from: path.join(scaffold, guide), to: guide },
  ]
  if (mode === 'new') {
    files.push(...listFiles(path.join(scaffold, 'templates', 'electron-vite-react'), '', generated))
  }
  return files
}

function rulesChange(target) {
  const primary = path.join(target, 'AGENTS.md')
  const override = path.join(target, 'AGENTS.override.md')
  let filename = override
  let original = fileContents(override)

  if (!original?.toString('utf8').replace(/^\uFEFF/, '').trim()) {
    filename = primary
    original = fileContents(primary)
  }
  if (original === null) {
    return { filename, original, addition: fs.readFileSync(path.join(scaffold, 'AGENTS.md')) }
  }

  let text
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(original)
  } catch {
    throw new Error('项目规则需使用 UTF-8 ' + filename)
  }
  if (text.includes('\0')) throw new Error('项目规则需使用 UTF-8 ' + filename)
  const start = text.indexOf(blockStart)
  const end = text.indexOf(blockEnd)
  if (start >= 0 || end >= 0) {
    if (start >= 0 && end > start && start === text.lastIndexOf(blockStart) && end === text.lastIndexOf(blockEnd)) {
      return { filename, original, addition: null }
    }
    throw new Error('项目规则中的 PersonalAI 标记不完整或重复 ' + filename)
  }

  const newline = text.includes('\r\n') ? '\r\n' : '\n'
  const separator = text.length === 0 || text.endsWith(newline + newline)
    ? ''
    : text.endsWith(newline) ? newline : newline + newline
  const note = [
    blockStart,
    '## PersonalAI',
    '',
    '任务涉及开发、设计或交付验证时，按需读取 [PersonalAI 工作流入口](.agents/PERSONALAI.md)。当前项目适用的既有规则优先。',
    blockEnd,
    '',
  ]
  return { filename, original, addition: Buffer.from(separator + note.join(newline)) }
}

function findPendingCopies(files, target) {
  const checked = new Map()
  const taken = new Set(['agents.md', 'agents.override.md'])
  const conflicts = []
  const pending = []

  for (const { from, to } of files) {
    const key = to.toLowerCase()
    if (taken.has(key)) throw new Error('脚手架包含重复或保留的路径 ' + to)
    taken.add(key)
    const destination = path.join(target, to)
    directoryExists(path.dirname(destination), checked)
    const original = fileContents(destination)
    const source = fileContents(from)
    if (source === null) throw new Error('脚手架缺少文件 ' + from)
    if (original === null) pending.push({ from, destination })
    else if (!original.equals(source)) conflicts.push(to)
  }
  if (conflicts.length) {
    throw new Error('已有文件内容不同，导入终止\n' + conflicts.map((name) => '  ' + name).join('\n'))
  }
  return pending
}

function applyRules(change) {
  if (!change.addition) return
  if (change.original === null) {
    fs.writeFileSync(change.filename, change.addition, { flag: 'wx' })
    return
  }
  const descriptor = fs.openSync(change.filename, fs.constants.O_RDWR | fs.constants.O_APPEND)
  try {
    if (!fs.readFileSync(descriptor).equals(change.original)) {
      throw new Error('项目规则在导入期间发生变更 ' + change.filename)
    }
    fs.writeFileSync(descriptor, change.addition)
  } finally {
    fs.closeSync(descriptor)
  }
}

function provision(mode, target) {
  if (isInside(scaffold, target) || isInside(target, scaffold)) {
    throw new Error('请指定与脚手架目录独立的目标目录')
  }
  const exists = directoryExists(target)
  if (mode === 'import' && !exists) throw new Error('导入目标目录尚不存在 ' + target)
  if (mode === 'new' && exists && fs.readdirSync(target).length) throw new Error('新项目需要空目录 ' + target)

  const files = copiesFor(mode)
  if (!exists) fs.mkdirSync(target, { recursive: true })
  const lock = path.join(target, '.personalai-setup.lock')
  try {
    fs.mkdirSync(lock)
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    throw new Error('目录中已有 PersonalAI 导入锁 ' + lock)
  }

  const createdFiles = []
  const createdDirectories = []
  try {
    if (mode === 'new' && fs.readdirSync(target).some((entry) => entry !== path.basename(lock))) {
      throw new Error('新项目需要空目录 ' + target)
    }
    const rules = rulesChange(target)
    const pending = findPendingCopies(files, target)
    for (const { from, destination } of pending) {
      makeOutputDirectory(path.dirname(destination), target, createdDirectories)
      fs.copyFileSync(from, destination, fs.constants.COPYFILE_EXCL)
      createdFiles.push(destination)
    }
    applyRules(rules)
    console.log((mode === 'new' ? '已创建项目 ' : '已导入 PersonalAI ') + target)
    console.log('新增 ' + pending.length + ' 个文件，' + (rules.addition ? '项目规则已接入。' : '项目规则已接入，无需重复添加。'))
  } catch (error) {
    if (mode === 'new') {
      for (const filename of createdFiles) fs.unlinkSync(filename)
      for (const directory of createdDirectories.reverse()) {
        fs.rmdirSync(directory)
      }
    }
    throw error
  } finally {
    fs.rmdirSync(lock)
  }
}

const args = process.argv.slice(2)
const [mode, directory] = args

if (args.length === 1 && (mode === '--help' || mode === '-h')) {
  console.log(usage)
} else if (args.length !== 2 || !['new', 'import'].includes(mode) || !directory.trim()) {
  console.error(usage)
  process.exitCode = 1
} else {
  try {
    provision(mode, path.resolve(directory))
  } catch (error) {
    console.error('PersonalAI ' + error.message)
    process.exitCode = 1
  }
}
