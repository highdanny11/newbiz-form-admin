<script setup lang="ts">
interface Props {
  width?: number
  height?: number
}

const props = withDefaults(defineProps<Props>(), {
  width: 120,
  height: 40,
})

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const FONTS = ['Arial', 'Georgia', 'Courier New', 'Verdana']

const canvasRef = ref<HTMLCanvasElement | null>(null)
const currentCode = ref('')

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randColor(minL: number, maxL: number) {
  return `hsl(${randInt(0, 360)},${randInt(50, 80)}%,${randInt(minL, maxL)}%)`
}

function drawCaptcha(code: string) {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const { width, height } = props

  // 背景漸層
  const grad = ctx.createLinearGradient(0, 0, width, height)
  grad.addColorStop(0, randColor(85, 95))
  grad.addColorStop(1, randColor(85, 95))
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)

  // 噪點
  const dotCount = randInt(30, 50)
  for (let i = 0; i < dotCount; i++) {
    ctx.beginPath()
    ctx.arc(randInt(0, width), randInt(0, height), randInt(1, 2), 0, Math.PI * 2)
    ctx.fillStyle = `rgba(${randInt(0, 180)},${randInt(0, 180)},${randInt(0, 180)},${(randInt(3, 7)) / 10})`
    ctx.fill()
  }

  // 字元
  const charWidth = width / code.length
  for (let i = 0; i < code.length; i++) {
    const fontSize = randInt(18, 24)
    ctx.font = `bold ${fontSize}px ${FONTS[randInt(0, FONTS.length - 1)]}`
    ctx.fillStyle = randColor(20, 45)
    ctx.save()
    const x = charWidth * i + charWidth / 2
    const y = height / 2 + randInt(-4, 4)
    ctx.translate(x, y)
    ctx.rotate(((randInt(-25, 25)) * Math.PI) / 180)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(code[i], 0, 0)
    ctx.restore()
  }

  // 干擾線
  const lineCount = randInt(4, 6)
  for (let i = 0; i < lineCount; i++) {
    ctx.beginPath()
    ctx.moveTo(randInt(0, width / 2), randInt(0, height))
    ctx.bezierCurveTo(
      randInt(0, width),
      randInt(0, height),
      randInt(0, width),
      randInt(0, height),
      randInt(width / 2, width),
      randInt(0, height),
    )
    ctx.strokeStyle = `rgba(${randInt(0, 200)},${randInt(0, 200)},${randInt(0, 200)},${(randInt(3, 5)) / 10})`
    ctx.lineWidth = randInt(5, 15) / 10
    ctx.stroke()
  }
}

function refresh() {
  const code = Array.from({ length: 5 }, () => CHARS[randInt(0, CHARS.length - 1)]).join('')
  currentCode.value = code
  nextTick(() => drawCaptcha(code))
}

onMounted(refresh)

defineExpose({
  get currentCode() { return currentCode.value },
  refresh,
})
</script>

<template>
  <canvas
    ref="canvasRef"
    :width="props.width"
    :height="props.height"
    class="cursor-pointer select-none rounded"
    title="點擊刷新驗證碼"
    @click="refresh"
  />
</template>
