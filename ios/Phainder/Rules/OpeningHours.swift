import Foundation

/// Both are "HH:MM" in Finnish time. `closes` can be "24:00".
struct TimeRange: Equatable, Decodable {
    let opens: String
    let closes: String
}

/// The file always has all seven days. A day without times is closed.
struct Week: Equatable, Decodable {
    let mon: [TimeRange]
    let tue: [TimeRange]
    let wed: [TimeRange]
    let thu: [TimeRange]
    let fri: [TimeRange]
    let sat: [TimeRange]
    let sun: [TimeRange]

    /// Takes Foundation's weekday, where Sunday is 1.
    func times(on weekday: Int) -> [TimeRange] {
        [sun, mon, tue, wed, thu, fri, sat][weekday - 1]
    }
}

struct FinnishTime: Equatable {
    let weekday: Int
    /// "HH:MM"
    let time: String
}

enum OpeningState {
    case open
    case closed
    case unknown
}

private let finnishCalendar: Calendar = {
    var calendar = Calendar(identifier: .gregorian)
    calendar.timeZone = TimeZone(identifier: "Europe/Helsinki")!
    return calendar
}()

/// The weekday and the time in Finland, whatever the phone's time zone and calendar.
func toFinnishTime(_ date: Date) -> FinnishTime {
    let parts = finnishCalendar.dateComponents([.weekday, .hour, .minute], from: date)
    return FinnishTime(
        weekday: parts.weekday!,
        time: String(format: "%02d:%02d", parts.hour!, parts.minute!)
    )
}

/// The times are all "HH:MM", so they compare as text, also with "24:00".
func openingState(of hours: Week?, at now: FinnishTime) -> OpeningState {
    guard let hours else { return .unknown }

    let isOpen = hours.times(on: now.weekday).contains { $0.opens <= now.time && now.time < $0.closes }
    return isOpen ? .open : .closed
}

func hoursText(_ times: [TimeRange]) -> String {
    times.map { "\($0.opens)–\($0.closes)" }.joined(separator: ", ")
}
