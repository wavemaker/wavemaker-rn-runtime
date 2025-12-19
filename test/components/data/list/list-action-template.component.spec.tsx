import React from 'react';
import { Text } from 'react-native';
import renderer from 'react-test-renderer';
import WmListActionTemplate from '@wavemaker/app-rn-runtime/components/data/list/list-action-template/list-action-template.component';
import WmList from '@wavemaker/app-rn-runtime/components/data/list/list.component';

describe('Test ListActionTemplate component', () => {
  test('Check validity of sample component', () => {
    const tree = renderer.create(<WmListActionTemplate name="test_ListActionTemplate" position="left"/>).toJSON();
    expect(tree).toMatchSnapshot();
  });

  test('should render children inside getTemplate', () => {
    const component = renderer.create(
      <WmListActionTemplate name="test_template" position="left">
        <Text>Action Button</Text>
      </WmListActionTemplate>
    );
    const instance = component.getInstance() as unknown as WmListActionTemplate;
    const template = instance.getTemplate();
    expect(template).toBeTruthy();
  });

  test('should register left template with parent list on mount', () => {
    const mockList = {
      leftActionTemplate: new Map(),
      rightActionTemplate: new Map()
    } as unknown as WmList;

    const component = renderer.create(
      <WmListActionTemplate name="test_template" position="left" itemIndex={0} />
    );
    const instance = component.getInstance() as unknown as WmListActionTemplate;
    (instance as any).parent = mockList;
    instance.componentDidMount();

    expect(mockList.leftActionTemplate.has(0)).toBe(true);
    expect(mockList.leftActionTemplate.get(0)).toBe(instance);
  });

  test('should register right template with parent list on mount', () => {
    const mockList = {
      leftActionTemplate: new Map(),
      rightActionTemplate: new Map()
    } as unknown as WmList;

    const component = renderer.create(
      <WmListActionTemplate name="test_template" position="right" itemIndex={1} />
    );
    const instance = component.getInstance() as unknown as WmListActionTemplate;
    (instance as any).parent = mockList;
    instance.componentDidMount();

    expect(mockList.rightActionTemplate.has(1)).toBe(true);
    expect(mockList.rightActionTemplate.get(1)).toBe(instance);
  });

  test('should remove template from parent list on unmount', () => {
    const mockList = {
      leftActionTemplate: new Map(),
      rightActionTemplate: new Map()
    } as unknown as WmList;

    const component = renderer.create(
      <WmListActionTemplate name="test_template" position="left" itemIndex={2} />
    );
    const instance = component.getInstance() as unknown as WmListActionTemplate;
    (instance as any).parent = mockList;
    instance.componentDidMount();

    expect(mockList.leftActionTemplate.has(2)).toBe(true);

    instance.componentWillUnmount();

    expect(mockList.leftActionTemplate.has(2)).toBe(false);
  });

  test('should not register template when itemIndex is not a number', () => {
    const mockList = {
      leftActionTemplate: new Map(),
      rightActionTemplate: new Map()
    } as unknown as WmList;

    const component = renderer.create(
      <WmListActionTemplate name="test_template" position="left" />
    );
    const instance = component.getInstance() as unknown as WmListActionTemplate;
    (instance as any).parent = mockList;
    instance.componentDidMount();

    expect(mockList.leftActionTemplate.size).toBe(0);
  });

  test('should handle multiple templates at different indices', () => {
    const mockList = {
      leftActionTemplate: new Map(),
      rightActionTemplate: new Map()
    } as unknown as WmList;

    const component1 = renderer.create(
      <WmListActionTemplate name="template_0" position="left" itemIndex={0} />
    );
    const instance1 = component1.getInstance() as unknown as WmListActionTemplate;
    (instance1 as any).parent = mockList;
    instance1.componentDidMount();

    const component2 = renderer.create(
      <WmListActionTemplate name="template_1" position="left" itemIndex={1} />
    );
    const instance2 = component2.getInstance() as unknown as WmListActionTemplate;
    (instance2 as any).parent = mockList;
    instance2.componentDidMount();

    expect(mockList.leftActionTemplate.size).toBe(2);
    expect(mockList.leftActionTemplate.get(0)).toBe(instance1);
    expect(mockList.leftActionTemplate.get(1)).toBe(instance2);
  });
});