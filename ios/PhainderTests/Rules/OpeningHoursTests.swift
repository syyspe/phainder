import Foundation
import Testing
@testable import Phainder

struct OpeningHoursTests {
    private let sunday = 1
    private let monday = 2
    private let wednesday = 4
    private let thursday = 5

    private func week(
        mon: [TimeRange] = [], wed: [TimeRange] = [], sun: [TimeRange] = []
    ) -> Week {
        Week(mon: mon, tue: [], wed: wed, thu: [], fri: [], sat: [], sun: sun)
    }

    @Test("uses Finnish time in winter and summer", arguments: [
        ("2026-01-14T22:05:00Z", FinnishTime(weekday: 5, time: "00:05")),
        ("2026-07-15T06:30:00Z", FinnishTime(weekday: 4, time: "09:30"))
    ])
    func usesFinnishTime(instant: String, expected: FinnishTime) throws {
        #expect(toFinnishTime(try Date(instant, strategy: .iso8601)) == expected)
    }

    @Test("is open from the opening time until the closing time", arguments: [
        ("08:59", OpeningState.closed),
        ("09:00", .open),
        ("17:59", .open),
        ("18:00", .closed)
    ])
    func isOpenUntilClosing(time: String, expected: OpeningState) {
        let hours = week(wed: [TimeRange(opens: "09:00", closes: "18:00")])

        #expect(openingState(of: hours, at: FinnishTime(weekday: wednesday, time: time)) == expected)
        #expect(openingState(of: hours, at: FinnishTime(weekday: thursday, time: time)) == .closed)
    }

    @Test("is closed during a lunch break")
    func isClosedDuringLunch() {
        let hours = week(wed: [
            TimeRange(opens: "09:00", closes: "12:00"),
            TimeRange(opens: "13:00", closes: "17:00")
        ])

        #expect(openingState(of: hours, at: FinnishTime(weekday: wednesday, time: "12:30")) == .closed)
        #expect(openingState(of: hours, at: FinnishTime(weekday: wednesday, time: "13:00")) == .open)
    }

    @Test("is open until 24:00")
    func isOpenUntilMidnight() {
        let hours = week(wed: [TimeRange(opens: "00:00", closes: "24:00")])

        #expect(openingState(of: hours, at: FinnishTime(weekday: wednesday, time: "00:00")) == .open)
        #expect(openingState(of: hours, at: FinnishTime(weekday: wednesday, time: "23:59")) == .open)
    }

    @Test("keeps unknown hours apart from closed")
    func keepsUnknownApart() {
        let noon = FinnishTime(weekday: wednesday, time: "12:00")

        #expect(openingState(of: nil, at: noon) == .unknown)
        #expect(openingState(of: week(), at: noon) == .closed)
    }

    @Test("finds the days at the ends of the week")
    func findsEndsOfWeek() {
        let onSunday = [TimeRange(opens: "12:00", closes: "16:00")]
        let onMonday = [TimeRange(opens: "09:00", closes: "18:00")]
        let hours = week(mon: onMonday, sun: onSunday)

        #expect(hours.times(on: sunday) == onSunday)
        #expect(hours.times(on: monday) == onMonday)
    }

    @Test("writes all the times of a day")
    func writesTimes() {
        let times = [TimeRange(opens: "09:00", closes: "11:30"), TimeRange(opens: "12:30", closes: "17:00")]

        #expect(hoursText(times) == "09:00–11:30, 12:30–17:00")
    }
}
