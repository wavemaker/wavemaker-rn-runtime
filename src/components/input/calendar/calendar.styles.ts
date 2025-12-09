import BASE_THEME, { AllStyle } from '@wavemaker/app-rn-runtime/styles/theme';
import { BaseStyles, defineStyles } from '@wavemaker/app-rn-runtime/core/base.component';
import { WmIconStyles } from '@wavemaker/app-rn-runtime/components/basic/icon/icon.styles';
import { TextStyle } from 'react-native';
import { WmSkeletonStyles } from '@wavemaker/app-rn-runtime/components/basic/skeleton/skeleton.styles';

export type WmCalendarStyles = BaseStyles & {
    calendar: AllStyle,
    calendarHeader: AllStyle,
    day: AllStyle,
    dayWrapper: AllStyle,
    notDayOfCurrentMonth: AllStyle,
    monthText: TextStyle,
    yearText: TextStyle,
    weekDay: AllStyle,
    today: AllStyle,
    todayText: AllStyle,
    prevMonthBtn: WmIconStyles,
    nextMonthBtn: WmIconStyles,
    prevYearBtn: WmIconStyles,
    nextYearBtn: WmIconStyles,
    selectedDay: AllStyle,
    selectedDayText: AllStyle,
    disabledDay: AllStyle,
    disabledDayText: AllStyle,
    rangeStartDay: AllStyle,
    rangeEndDay: AllStyle,
    rangeMiddleDay: AllStyle,
    rangeStartDayText: AllStyle,
    rangeEndDayText: AllStyle,
    rangeMiddleDayText: AllStyle,
    eventDay1: AllStyle,
    eventDay2: AllStyle,
    eventDay3: AllStyle,
    skeleton: WmSkeletonStyles;
    headerSkeleton: WmSkeletonStyles;
};

export const DEFAULT_CLASS = 'app-calendar';
BASE_THEME.registerStyle((themeVariables, addStyle) => {
    const defaultStyles: WmCalendarStyles = defineStyles<WmCalendarStyles>({
        root: {
            width: '100%',
            minHeight: 456,
            minWidth: 360
        },
        text: {
            color: themeVariables.calendarDateColor
        },
        calendar : {
            backgroundColor: themeVariables.calendarBgColor,
            borderColor: themeVariables.calendarHeaderBgColor,
            // borderWidth: 1,
            borderStyle: 'solid',
            marginTop: 0,   
            paddingTop: 0,
            paddingBottom: 0,
            elevation: 6
        },
        calendarHeader : {
            backgroundColor: themeVariables.calendarHeaderBgColor,
            borderColor: themeVariables.calendarHeaderBgColor,
            borderBottomWidth: 1,
            borderStyle: 'solid',
            paddingTop: 8,
            paddingBottom: 8
        },
        weekDay: {
            backgroundColor: themeVariables.calendarBgColor,
            borderColor: themeVariables.calendarHeaderBgColor,
            borderBottomWidth: 1,
            borderStyle: 'solid',
            padding: 2,
        },
        weekDayText: {
            color: themeVariables.calendarWeekDayTextColor,
            fontWeight: '400',
            fontFamily: themeVariables.baseFont,
            fontSize: 16,
        },
        day: {
            borderColor: 'transparent',
            color: themeVariables.calendarDateColor,
            fontSize: 16,
            fontFamily: themeVariables.baseFont,
            fontWeight: '400'
        },
        dayWrapper: {
            backgroundColor: themeVariables.calendarBgColor,
            borderColor: 'transparent',
            flex: 1,
            aspectRatio: 1,
            // minWidth: 36,
            // maxWidth: 50,
            borderRadius: 999
        },
        notDayOfCurrentMonth: {
            color: themeVariables.calendarNotCurrentMonthDateColor,
            fontWeight: 'normal',
            opacity: 0.5
        },
        monthText: {
            fontWeight: '500',
            fontFamily: themeVariables.baseFont,
            color: themeVariables.calendarHeaderTextColor
        },
        yearText: {
            fontWeight: '500',
            fontFamily: themeVariables.baseFont,
            color: themeVariables.calendarHeaderTextColor
        },
        today: {
            backgroundColor: themeVariables.calendarBgColor,
            borderColor: themeVariables.primaryColor
        },
        todayText: {
            backgroundColor: themeVariables.calendarSelectedDayBgColor
        },
        eventDay1 : {
            color: themeVariables.calendarEventDay1Color
        },
        eventDay2 : {
            color: themeVariables.calendarEventDay2Color
        },
        eventDay3 : {
            color: themeVariables.calendarEventDay3Color
        },
        selectedDay: {
            backgroundColor: themeVariables.calendarSelectedDayBgColor
        },
        selectedDayText: {
            backgroundColor: themeVariables.calendarSelectedDayBgColor,
            color: themeVariables.calendarSelectedDayTextColor,
            fontWeight: 'bold'
        },
        disabledDay: {
            backgroundColor: themeVariables.calendarBgColor,
            opacity: 0.3
        },
        disabledDayText: {
            color: themeVariables.calendarDateColor,
            opacity: 0.3,
            textDecorationLine: 'line-through'
        },
        rangeStartDay: {
            backgroundColor: themeVariables.calendarSelectedDayBgColor,
            borderTopLeftRadius: 999,
            borderBottomLeftRadius: 999,
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0,
            marginRight: 0
        },
        rangeEndDay: {
            backgroundColor: themeVariables.calendarSelectedDayBgColor,
            borderTopLeftRadius: 0,
            borderBottomLeftRadius: 0,
            borderTopRightRadius: 999,
            borderBottomRightRadius: 999,
            marginLeft: 0
        },
        rangeMiddleDay: {
            backgroundColor: themeVariables.calendarSelectedDayBgColor,
            opacity: 0.5,
            borderRadius: 0
        },
        rangeStartDayText: {
            backgroundColor: themeVariables.calendarSelectedDayBgColor,
            color: themeVariables.calendarSelectedDayTextColor,
            fontWeight: 'bold'
        },
        rangeEndDayText: {
            backgroundColor: themeVariables.calendarSelectedDayBgColor,
            color: themeVariables.calendarSelectedDayTextColor,
            fontWeight: 'bold'
        },
        rangeMiddleDayText: {
            // opacity: 0.5,
            backgroundColor: "rgba(255,255,255,0)",
            color: themeVariables.calendarDateColor,
            fontWeight: '500'
        },
        prevMonthBtn: {
            root: {
                color: themeVariables.calendarPrevMonthIconColor
            }
        } as WmIconStyles,
        nextMonthBtn: {
            root: {
                color: themeVariables.calendarNextMonthIconColor
            }
        } as WmIconStyles,
        prevYearBtn: {
            root: {
                color: themeVariables.calendarPrevYearIconColor
            }
        } as WmIconStyles,
        nextYearBtn: {
            root: {
                color: themeVariables.calendarNextYearIconColor
            }
        } as WmIconStyles,
        skeleton: {
            root: {
                display:'flex', 
                justifyContent: 'center',
                backgroundColor:'#fff',
                paddingHorizontal: 8,
                alignItems: 'center',
            },
          } as any as  WmSkeletonStyles ,
        headerSkeleton: {
            root: {
                width: '100%',
                display:'flex', 
                flexDirection:'row', 
                alignItems: 'center',
                justifyContent: 'space-around',
                marginBottom: 16
            } 
        } as any as WmSkeletonStyles
    });

    addStyle(DEFAULT_CLASS, '', defaultStyles);
    addStyle(DEFAULT_CLASS + '-rtl', '', {
        prevMonthBtn: {
            root: {
                transform: [ {rotateY: '180deg'}]
            }
        } as any as WmIconStyles,
        nextMonthBtn: {
            root: {
                transform: [ {rotateY: '180deg'}]            
            },
        } as any as WmIconStyles,
        monthText: {
            padding: 2
        },
        yearText: {
            padding: 2
        }
    });
});