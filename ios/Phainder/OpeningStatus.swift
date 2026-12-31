import SwiftUI

/// Says in words whether a pharmacy is open, and today's hours when they are known.
struct OpeningStatus: View {
    let hours: Week?
    let now: FinnishTime
    let openColor: Color

    var body: some View {
        if let hours {
            knownStatus(for: hours)
        } else {
            Text("unknownHours")
        }
    }

    private func knownStatus(for hours: Week) -> Text {
        let today = hours.times(on: now.weekday)
        if today.isEmpty { return Text("closedToday") }

        let isOpen = openingState(of: hours, at: now) == .open
        let state = isOpen ? Text("open").foregroundStyle(openColor) : Text("closed")
        let times = Text("hoursToday \(hoursText(today))")
        return Text("\(state.font(.overpass(.bold, size: 16))) \(times)")
    }
}
