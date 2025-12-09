import React from 'react';
import { DimensionValue, View } from 'react-native';
import { isString } from 'lodash';
import moment, { Moment } from 'moment';
import { BaseComponent, BaseComponentState } from '@wavemaker/app-rn-runtime/core/base.component';

import { MonthView } from './views/month-view';
import WmCalendarProps from './calendar.props';
import { DEFAULT_CLASS, WmCalendarStyles } from './calendar.styles';
import WmIcon from '../../basic/icon/icon.component';
import { createSkeleton } from '@wavemaker/app-rn-runtime/components/basic/skeleton/skeleton.component'
import { WmSkeletonStyles } from '../../basic/skeleton/skeleton.styles';

export class WmCalendarState extends BaseComponentState<WmCalendarProps> {
  selectedDate: Moment = moment();
  viewDate: Moment = moment();
  startDate: Moment = null as any;
  endDate: Moment = null as any;
  selectionInProgress: boolean = false;
  previousSelectedDate: Moment = null as any;
  previousStartDate: Moment = null as any;
  previousEndDate: Moment = null as any;
  calendar: Map<String, { date: number, events: any []}> = new Map();
}

const DEFAULT_DATE_FORMAT = 'YYYY-MM-DD';

export default class WmCalendar extends BaseComponent<WmCalendarProps, WmCalendarState, WmCalendarStyles> {

  constructor(props: WmCalendarProps) {
    super(props, DEFAULT_CLASS, new WmCalendarProps(), new WmCalendarState());
  }

  componentDidMount() {
    super.componentDidMount && super.componentDidMount();
    // Initialize from props if provided
    const updates: any = {};
    if (this.state.props.rangestartdate) {
      updates.startDate = moment(this.state.props.rangestartdate, DEFAULT_DATE_FORMAT);
      updates.viewDate = updates.startDate;
    }
    if (this.state.props.rangeenddate) {
      updates.endDate = moment(this.state.props.rangeenddate, DEFAULT_DATE_FORMAT);
      updates.viewDate = updates.endDate;
      updates.selectionInProgress = false;
    } else if (updates.startDate) {
      updates.selectionInProgress = true;
    }
    if (this.state.props.datavalue) {
      updates.selectedDate = isString(this.state.props.datavalue) 
        ? moment(this.state.props.datavalue, DEFAULT_DATE_FORMAT) 
        : moment(this.state.props.datavalue);
      updates.viewDate = updates.selectedDate;
    }
    if (Object.keys(updates).length > 0) {
      this.updateState(updates as WmCalendarState);
    }
  }

  onDateChange = (date: Moment) => {
    if (this.state.props.selectionmode === 'range') {
      // Range selection logic (booking app style)
      if (!this.state.startDate || this.state.endDate) {
        // First click or reset: start new selection
        this.updateState({
          startDate: date,
          endDate: null as any,
          viewDate: date,
          selectionInProgress: true
        } as WmCalendarState);
        // Don't fire callback or update props - selection not complete
      } else {
        // Second click: check if it's after or same as start date
        const start = this.state.startDate;
        
        if (date.isAfter(start, 'date') || date.isSame(start, 'date')) {
          // Valid range (including same-day range)
          const startFormatted = moment(start).format(DEFAULT_DATE_FORMAT);
          const endFormatted = moment(date).format(DEFAULT_DATE_FORMAT);
          
          // Store previous range for new callback
          const previousRange = {
            start: this.state.startDate ? moment(this.state.startDate).format(DEFAULT_DATE_FORMAT) : null,
            end: this.state.endDate ? moment(this.state.endDate).format(DEFAULT_DATE_FORMAT) : null
          };
          
          this.updateState({
            props: { ...this.state.props, startdate: startFormatted, enddate: endFormatted },
            startDate: start,
            endDate: date,
            viewDate: date,
            selectionInProgress: false,
            previousStartDate: this.state.startDate,
            previousEndDate: this.state.endDate
          } as any);
          
          // NEW onDateselect callback - pass previous and current range
          this.invokeEventCallback('onDateselect', [
            previousRange, 
            { start: startFormatted, end: endFormatted }, 
            this
          ]);
        } else {
          // Selected date is before start - reset selection with new start
          this.updateState({
            startDate: date,
            endDate: null as any,
            viewDate: date,
            selectionInProgress: true
          } as WmCalendarState);
          // Don't fire callback - selection restarted
        }
      }
    } else {
      // Single date selection logic
      const d = moment(date).format(DEFAULT_DATE_FORMAT);
      const dateWindow = this.state.calendar.get(d);
      
      // Store previous selection for new callback
      const previousDate = this.state.selectedDate 
        ? moment(this.state.selectedDate).format(DEFAULT_DATE_FORMAT) 
        : null;
      
      this.updateState({
        props: {datavalue: d},
        selectedDate: date,
        viewDate: date,
        previousSelectedDate: this.state.selectedDate
      } as WmCalendarState);
      
      // ORIGINAL onSelect callback - unchanged
      this.invokeEventCallback('onSelect', [d, d, this, dateWindow?.events]);
      
      // NEW onDateselect callback
      this.invokeEventCallback('onDateselect', [previousDate, d, this]);
    }
  }

  onViewChange = (date: Moment) => {
    this.updateState({
      viewDate: date
    } as WmCalendarState);
  }

  prepareDataset(dataset: any[]) {
    if (!dataset) {
      return;
    }
    const state = {
      calendar: new Map()
    } as WmCalendarState;
    const eventStartKey = this.state.props.eventstart;
    dataset.forEach(d => {
      let startDate = d[eventStartKey];
      if (!isString(startDate)) {
        startDate = moment(startDate).format(DEFAULT_DATE_FORMAT);
      }
      if (!state.calendar.has(startDate)) {
        state.calendar.set(startDate, {
          date: moment(startDate, DEFAULT_DATE_FORMAT).get('milliseconds'),
          events: []
        });
      }
      const dateWindow = state.calendar.get(startDate);
      dateWindow?.events.push(d);
    });
    this.updateState(state);
  }

  onPropertyChange(name: string, $new: any, $old: any) {
    switch(name) {
      case 'dataset':
        this.prepareDataset($new);
        break;
      case 'datavalue':
        if ($new) {
          const newDate = isString($new) ? moment($new, DEFAULT_DATE_FORMAT) : moment($new);
          this.updateState({
            selectedDate: newDate,
            viewDate: newDate
          } as WmCalendarState)
        }
        break;
      case 'startdate':
        if ($new) {
          const newStartDate = isString($new) ? moment($new, DEFAULT_DATE_FORMAT) : moment($new);
          this.updateState({
            startDate: newStartDate,
            viewDate: newStartDate,
            selectionInProgress: !this.state.endDate
          } as WmCalendarState);
        } else {
          // Clearing start date - reset entire range selection
          this.updateState({
            startDate: null as any,
            endDate: null as any,
            selectionInProgress: false
          } as WmCalendarState);
        }
        break;
      case 'enddate':
        if ($new) {
          const newEndDate = isString($new) ? moment($new, DEFAULT_DATE_FORMAT) : moment($new);
          this.updateState({
            endDate: newEndDate,
            viewDate: newEndDate,
            selectionInProgress: false
          } as WmCalendarState);
        } else {
          // Clearing end date - back to "selecting" state
          this.updateState({
            endDate: null as any,
            selectionInProgress: !!this.state.startDate
          } as WmCalendarState);
        }
        break;
    }
  }

  renderDay = (date: Moment) => {
    const dateWindow = this.state.calendar.get(moment(date).format(DEFAULT_DATE_FORMAT));
    if (dateWindow) {
      return (
        <WmIcon
          iconclass="fa fa-circle"
          iconsize={8}
          styles={{
            root: {marginTop: -8, alignSelf: 'flexStart'},
            icon: this.styles['eventDay' + Math.min(3, dateWindow.events.length)]}}></WmIcon>
      );
    }
    return (<></>);
  }

  componentDidUpdate(prevProps: WmCalendarProps, prevState: WmCalendarState, snapshot: any) {
    super.componentDidUpdate && super.componentDidUpdate(prevProps, prevState, snapshot);
    this.invokeEventCallback('onViewrender', [this, null]);
  }

  public renderSkeleton(props: WmCalendarProps): React.ReactNode {
    return (
    <View style={[this.styles.root, this.styles.skeleton.root]}>
      <View style={this.styles.headerSkeleton.root}>
        {createSkeleton(this.theme, {} as WmSkeletonStyles, {width: '10%', height: 28,borderRadius: 4})}
        {createSkeleton(this.theme, {} as WmSkeletonStyles, {width: '68%', height: 16, borderRadius: 4})}
        {createSkeleton(this.theme, {}as WmSkeletonStyles, {width: '10%', height: 28, borderRadius: 4})}
      </View>
      {createSkeleton(this.theme, {} as WmSkeletonStyles, {width: '96%', margin: 8, height: 320, borderRadius: 4})}
      </View>)
  } 

  renderWidget(props: WmCalendarProps) {
    this.invokeEventCallback('onBeforerender', [null, this]);
    return (
      <View style={this.styles.root} onLayout={(event) => this.handleLayout(event)}>
        {this._background}
        <MonthView
            date={this.state.viewDate}
            selectedDate={this.state.selectedDate}
            selectDate={this.onDateChange}
            onViewChange={this.onViewChange}
            minDate={this.state.props.mindate ? moment(this.state.props.mindate, DEFAULT_DATE_FORMAT) : undefined}
            maxDate={this.state.props.maxdate ? moment(this.state.props.maxdate, DEFAULT_DATE_FORMAT) : undefined}
            selectionMode={this.state.props.selectionmode}
            startDate={this.state.startDate}
            endDate={this.state.endDate}
            format={DEFAULT_DATE_FORMAT}
            renderChildDay={this.renderDay}
            containerStyle={this.styles.calendar}
            dateSelectedWarpDayStyle={this.styles.selectedDay}
            selectedDayTextStyle={this.styles.selectedDayText}
            warpRowWeekdays={this.styles.weekDay}
            warpRowControlMonthYear={this.styles.calendarHeader}
            weekdayStyle={this.styles.weekDayText}
            warpDayStyle={this.styles.dayWrapper}
            textDayStyle={this.styles.day}
            yearTextStyle={this.styles.yearText}
            monthTextStyle={this.styles.monthText}
            currentDayStyle={this.styles.today}
            currentDayTextStyle={this.styles.todayText}
            notDayOfCurrentMonthStyle={this.styles.notDayOfCurrentMonth}
            disabledDayStyle={this.styles.disabledDay}
            disabledDayTextStyle={this.styles.disabledDayText}
            rangeStartDayStyle={this.styles.rangeStartDay}
            rangeEndDayStyle={this.styles.rangeEndDay}
            rangeMiddleDayStyle={this.styles.rangeMiddleDay}
            rangeStartDayTextStyle={this.styles.rangeStartDayText}
            rangeEndDayTextStyle={this.styles.rangeEndDayText}
            rangeMiddleDayTextStyle={this.styles.rangeMiddleDayText}
            renderPrevYearButton={() =>
              (<WmIcon id={this.getTestId('prevyearicon')} iconclass="wi wi-angle-double-left" styles={this.styles.prevYearBtn} accessibilitylabel='previous year' accessibilityrole='button'/>)}
            renderPrevMonthButton={() =>
              (<WmIcon id={this.getTestId('prevmonthicon')} iconclass="wi wi-chevron-left fa-2x" styles={this.styles.prevMonthBtn} accessibilitylabel='previous month' accessibilityrole='button'/>)}
            renderNextMonthButton={() =>
                (<WmIcon id={this.getTestId('nextmonthicon')} iconclass="wi wi-chevron-right fa-2x" styles={this.styles.nextMonthBtn} accessibilitylabel='next month' accessibilityrole='button'/>)}
            renderNextYearButton={() =>
                (<WmIcon  id={this.getTestId('nextyearicon')} iconclass="wi wi-angle-double-right" styles={this.styles.nextYearBtn} accessibilitylabel='next year' accessibilityrole='button'/>)}
          />
      </View>
    );
  }
}
