import { AppIntentManager, AppIntentProtocol, Widget } from "scripting"
import { progress } from "./calendar"

const key = "bren.checkins.v1"
export function readHistory() {
  return Storage.get<number[]>(key) ?? []
}

export const CheckIn = AppIntentManager.register({
  name: "BrenDailyCheckIn",
  protocol: AppIntentProtocol.AppIntent,
  perform: async (_params: undefined) => {
    // 在点按时重新取日期及记录，跨午夜、重复点按均不会补签或重复累计。
    const history = readHistory()
    const state = progress(history)
    if (!state.checked) Storage.set(key, [...history, state.today])
    Widget.reloadAll()
  }
})
