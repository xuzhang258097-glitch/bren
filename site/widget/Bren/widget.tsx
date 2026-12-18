import { Button, HStack, Image, Link, Script, Text, VStack, Widget } from "scripting"
import { CheckIn, readHistory } from "./app_intents"
import { progress } from "./calendar"

const home = "https://xuzhang258097-glitch.github.io/bren/"
const daily = home + "library/?subject=daily"
const state = progress(readHistory())
const { width, height } = Widget.displaySize
const small = Widget.family === "systemSmall"
const scale = small ? Math.min(width / 198, height / 164) : Math.min(width / 360, height / 170)
const p = (points: number) => points * scale

function Tracker() {
  return (
    <VStack alignment="leading" spacing={p(12)}>
      <HStack spacing={p(5)}>
        <Image systemName="flame.fill" font={p(22)} foregroundStyle="#FFE0A0" />
        <Text font={{ size: p(23), weight: "bold" }} foregroundStyle="#FFFFFF" lineLimit={1}>
          {`连续 ${state.streak} 天`}
        </Text>
      </HStack>
      <Button buttonStyle="plain" intent={CheckIn(undefined)}>
        <HStack spacing={p(5)} frame={{ width: p(108), height: p(34) }}
          background={{ style: "#FFFFFF", shape: "capsule" }}>
          <Image systemName={state.checked ? "checkmark.circle.fill" : "pawprint.fill"}
            font={p(16)} foregroundStyle="#195A93" />
          <Text foregroundStyle="#195A93" font={{ size: p(14), weight: "semibold" }}>
            {state.checked ? "已打卡" : "今日打卡"}
          </Text>
        </HStack>
      </Button>
      <HStack spacing={p(6)}>
        {state.slots.map(day => (
          <VStack key={day.label} spacing={p(5)} frame={{ width: p(18) }}>
            <Text font={{ size: p(11), weight: day.current ? "bold" : "regular" }}
              foregroundStyle={day.current ? "#FFE0A0" : "#FFFFFF"}>{day.label}</Text>
            <Image systemName={day.done ? "checkmark.circle.fill" : day.current ? "circle" : "circle.fill"}
              foregroundStyle={day.current ? "#FFE0A0" : "#FFFFFF"}
              font={p(day.current || day.done ? 16 : 8)} opacity={day.current || day.done ? 1 : 0.45}
              frame={{ width: p(18), height: p(18) }} />
          </VStack>
        ))}
      </HStack>
    </VStack>
  )
}

function Bren() {
  const frame = { width, height }
  if (small) {
    return <VStack frame={frame} widgetBackground="#22639D" widgetURL={daily}><Tracker /></VStack>
  }
  const art = state.checked ? "Bren-cat-done.png" : "Bren-cat.png"
  const size = Math.min(height * 0.935, width * 0.44)
  return (
    <HStack spacing={0} frame={frame} widgetBackground="#296EB5"
      background={{
        gradient: [
          { color: "#2164A9", location: 0 },
          { color: "#3984C9", location: 0.48 },
          { color: "#A4DAF6", location: 1 }
        ],
        startPoint: { x: 0, y: 0.9 }, endPoint: { x: 1, y: 0.15 }
      }}>
      <VStack frame={{ width: width * 0.56, height }}><Tracker /></VStack>
      <Link url={daily}>
        <VStack frame={{ width: width * 0.44, height, alignment: "bottom" }}>
          <Image filePath={Script.directory + "/" + art} resizable
            frame={{ width: size, height: size }} widgetAccentedRenderingMode="fullColor"
            accessibilityLabel="和小猫一起做每日一练" />
        </VStack>
      </Link>
    </HStack>
  )
}

Widget.present(<Bren />, { policy: "after", date: new Date(state.next + 1000) })
