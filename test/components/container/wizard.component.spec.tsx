import React, { createRef, ReactNode } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import WmWizard from '@wavemaker/app-rn-runtime/components/container/wizard/wizard.component';

import WmWizardProps from '@wavemaker/app-rn-runtime/components/container/wizard/wizard.props';
import {
  render,
  fireEvent,
  screen,
  waitFor,
  act,
} from '@testing-library/react-native';
import WmWizardstep from '@wavemaker/app-rn-runtime/components/container/wizard/wizardstep/wizardstep.component';
import WmWizardstepProps from '@wavemaker/app-rn-runtime/components/container/wizard/wizardstep/wizardstep.props';

// Mock
import AppModalService from '@wavemaker/app-rn-runtime/runtime/services/app-modal.service';
import { ModalProvider } from '@wavemaker/app-rn-runtime/core/modal.service';

const timer = async (time: number = 100) => {
  await new Promise((resolve: any, reject) => {
    setTimeout(() => {
      resolve();
    }, time);
  });
};

describe('Test Wizard component', () => {
  const wizardStepPropsObject = { ...new WmWizardstepProps() };
  const wizardPropsObject = { ...new WmWizardProps() };

  const steps = [
    <WmWizardstep
      {...wizardStepPropsObject}
      key={0}
      index={0}
      title="Step 1"
      name="step1"
    >
      <Text>Content of Step 1</Text>
    </WmWizardstep>,
    <WmWizardstep
      {...wizardStepPropsObject}
      key={1}
      index={1}
      title="Step 2"
      name="step2"
    >
      <Text>Content of Step 2</Text>
    </WmWizardstep>,
    <WmWizardstep
      {...wizardStepPropsObject}
      key={2}
      index={2}
      title="Step 3"
      name="step3"
    >
      <Text>Content of Step 3</Text>
    </WmWizardstep>,
  ];

  const defaultProps = {
    actionsalignment: 'right',
    children: steps,
    cancelable: true,
    cancelbtnlabel: 'Cancel',
    donebtnlabel: 'Done',
    nextbtnlabel: 'Next',
    previousbtnlabel: 'Previous',
    defaultstep: 'step1',
    progresstype: 'default',
    headernavigation: true,
  } as unknown as WmWizardProps;

  const renderComponent = (props = {}) => {
    AppModalService.modalsOpened = [];
    return render(
      <ModalProvider value={AppModalService}>
        <WmWizard {...defaultProps} {...props} name="test_wizard" />
      </ModalProvider>
    );
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Check validity of sample component', () => {
    const tree = renderComponent();
    expect(tree).toMatchSnapshot();
  });

  it('renders without crashing', async () => {
    const ref = createRef();
    const tree = renderComponent({ ref });

    await timer(300);

    await waitFor(() => {
      expect(screen.getByText('Step 1')).toBeTruthy();
      expect(screen.getByText('Content of Step 1')).toBeTruthy();
    });
  });

  it('should render when defaultstep is none', async () => {
    const tree = renderComponent({ defaultstep: 'none' });
    await timer(500);

    expect(tree).toMatchSnapshot();

    expect(tree.queryByText('Step 1')).toBeNull();
    expect(tree.queryByText('Content of Step 1')).toBeNull();
  });

  it('should navigate to the next step when the next button is clicked', async () => {
    renderComponent();
    await timer(300);

    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      expect(screen.getByText('Step 2')).toBeTruthy();
    });
  });

  it('should navigate to the previous step when the previous button is clicked', async () => {
    renderComponent({ defaultstep: 'step2' });
    await timer(300);

    fireEvent.press(screen.getByText(defaultProps.previousbtnlabel));
    await waitFor(() => {
      expect(screen.getByText('Step 1')).toBeTruthy();
    });
  });

  it('renders wizard steps', async () => {
    const ref = createRef();
    renderComponent({ ref });
    await timer(300);

    expect(screen.getByText('Step 1')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByText('Content of Step 1')).toBeTruthy();
    });

    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      fireEvent.press(screen.getByText('Step 2'));
      expect(screen.getByText('Content of Step 2')).toBeTruthy();
    });

    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      fireEvent.press(screen.getByText('Step 3'));
      expect(screen.getByText('Content of Step 3')).toBeTruthy();
      expect(screen.getByText(defaultProps.donebtnlabel)).toBeTruthy();
    });
  });

  it('should call onDone callback when the done button is clicked on the last step', async () => {
    const mockDoneCallback = jest.fn();
    const invokeEventCallbackMock = jest.spyOn(
      WmWizard.prototype,
      'invokeEventCallback'
    );
    const props = {
      ...defaultProps,
      defaultstep: 'step3',
      onDone: mockDoneCallback,
    };

    renderComponent(props);
    await timer(300);

    fireEvent.press(screen.getByText('Done'));
    await waitFor(() => {
      expect(mockDoneCallback).toHaveBeenCalled();
      expect(invokeEventCallbackMock).toHaveBeenCalledWith(
        'onDone',
        expect.anything()
      );
    });
  });

  it('should call onCancel callback when the cancel button is clicked', async () => {
    const invokeEventCallbackMock = jest.spyOn(
      WmWizard.prototype,
      'invokeEventCallback'
    );
    const mockCancelCallback = jest.fn();
    const props = { ...defaultProps, onCancel: mockCancelCallback };

    const { getByText } = renderComponent(props);
    await timer(300);

    fireEvent.press(getByText('Cancel'));
    await waitFor(() => {
      expect(mockCancelCallback).toHaveBeenCalled();
      expect(invokeEventCallbackMock).toHaveBeenCalledWith(
        'onCancel',
        expect.anything()
      );
    });
  });

  test('should skip the hidden steps when pressed next or prev button', async () => {
    const steps = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        name="step1"
        enableskip={true}
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Step 2"
        name="step2"
        enableskip={true}
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={2}
        index={2}
        title="Step 3"
        name="step3"
        enableskip={true}
        show={false}
      >
      <Text>Content of Step 3</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={3}
        index={3}
        title="Step 4"
        name="step4"
        enableskip={true}
      >
      <Text>Content of Step 4</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={4}
        index={4}
        title="Step 5"
        name="step5"
        enableskip={true}
        show={true}
      >
      <Text>Content of Step 5</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={5}
        index={5}
        title="Step 6"
        name="step6"
        enableskip={true}
        show={true}
      >
      <Text>Content of Step 6</Text>
      </WmWizardstep>,
    ];
    
    const customRef = createRef<WmWizard>();
    renderComponent({ children: steps, ref: customRef });
    await timer();

    const nextButton = screen.getByTestId('test_wizard_nextbtn_a');
    fireEvent(nextButton, 'press');
    await timer();
    fireEvent(nextButton, 'press');
    await timer();
    fireEvent(nextButton, 'press');
    await timer();

    await waitFor(() => {
      expect(customRef.current?.state.currentStep).toBe(3)
    })
  })

  it('should call onSkip callback when the skip button is clicked', async () => {
    const invokeEventCallbackMock = jest.spyOn(
      WmWizard.prototype,
      'invokeEventCallback'
    );
    const steps = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        name="step1"
        enableskip={true}
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Step 2"
        name="step2"
        enableskip={true}
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={2}
        index={2}
        title="Step 3"
        name="step3"
        enableskip={true}
      >
        <Text>Content of Step 3</Text>
      </WmWizardstep>,
    ];

    const props = {
      ...defaultProps,
      children: steps,
      onSkip: jest.fn(),
    };

    const { getByText } = renderComponent(props);
    await timer(300);

    fireEvent.press(getByText('Skip'));

    await waitFor(() => {
      expect(invokeEventCallbackMock).toHaveBeenCalledWith(
        'onChange',
        expect.anything()
      );
    });
  });

  it('should call change function when the next button is clicked', async () => {
    const invokeEventCallbackMock = jest.spyOn(
      WmWizard.prototype,
      'invokeEventCallback'
    );
    const mockChangeCallback = jest.fn();
    const props = { ...defaultProps, onChange: mockChangeCallback };

    const { getByText } = renderComponent(props);
    await timer(300);

    fireEvent.press(getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      expect(mockChangeCallback).toHaveBeenCalled();
      expect(invokeEventCallbackMock).toHaveBeenCalledWith(
        'onChange',
        expect.anything()
      );
    });
  });

  it('should call change function when the previous button is clicked', async () => {
    const invokeEventCallbackMock = jest.spyOn(
      WmWizard.prototype,
      'invokeEventCallback'
    );
    const mockChangeCallback = jest.fn();
    const props = {
      ...defaultProps,
      defaultstep: 'step2',
      onChange: mockChangeCallback,
    };

    const { getByText } = renderComponent(props);
    await timer(300);

    fireEvent.press(getByText(defaultProps.previousbtnlabel));
    await waitFor(() => {
      expect(mockChangeCallback).toHaveBeenCalled();
      expect(invokeEventCallbackMock).toHaveBeenCalledWith(
        'onChange',
        expect.anything()
      );
    });
  });

  it('should align the actions to left', async () => {
    const ref = createRef();
    renderComponent({ actionsalignment: 'left', ref });
    expect(screen).toMatchSnapshot();
    await timer(300);
    
    const component = screen.UNSAFE_getAllByType(View)[1];

    expect(component.props.children[3].props.style[1].flexDirection).toBe('row');
  });

  it('should align the actions to right', async () => {
    const ref = createRef();
    renderComponent({ actionsalignment: 'right', ref });
    await timer(300);

    const component = screen.UNSAFE_getAllByType(View)[1];

    expect(component.props.children[3].props.style[1].flexDirection).toBe(
      'row-reverse'
    );
  });

  it('updates default step', async () => {
    renderComponent({ defaultstep: 'step2' });
    await timer(300);

    await waitFor(() => {
      expect(screen.getByText('Step 2')).toBeTruthy();
      expect(screen.getByText('Content of Step 2')).toBeTruthy();
    });
  });

  it('should render cancel button', async () => {
    renderComponent();
    await timer(300);
    expect(screen.getByText(defaultProps.cancelbtnlabel)).toBeTruthy();
  });

  it("shouldn't render cancel button", async () => {
    renderComponent({ cancelable: false });
    await timer(300);
    expect(screen.queryByText(defaultProps.cancelbtnlabel)).toBeFalsy();
  });

  it('should handle show property', async () => {
    renderComponent({ show: false });
    await timer(300);
    expect(screen.root.props.style).toMatchObject({
      height: 0,
      width: 0,
    });
  });

  xit('should render Progress Circle Header', async () => {
    const renderProgressCircleHeaderSpy = jest.spyOn(
      WmWizard.prototype,
      'renderProgressCircleHeader'
    );
    const tree = renderComponent({ classname: 'progress-circle-header' });
    await timer(300);
    expect(tree).toMatchSnapshot();
    expect(renderProgressCircleHeaderSpy).toHaveBeenCalled();
    renderProgressCircleHeaderSpy.mockRestore();
    expect(
      tree.getByTestId('test_wizard_progress_progresscircle')
    ).toBeTruthy();
  });

  it('renders wizard steps for progress circle header', async () => {
    const ref = createRef();
    renderComponent({ ref, classname: 'progress-circle-header' });
    await timer(300);

    expect(screen.getByText('Step 1')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByText('Content of Step 1')).toBeTruthy();
    });

    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      fireEvent.press(screen.getByText('Step 2'));
      expect(screen.getByText('Content of Step 2')).toBeTruthy();
    });

    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      fireEvent.press(screen.getByText('Step 3'));
      expect(screen.getByText('Content of Step 3')).toBeTruthy();
      expect(screen.getByText(defaultProps.donebtnlabel)).toBeTruthy();
    });
  });

  it('should skip the step when the skip link is clicked', async () => {
    const steps = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        name="step1"
        enableskip={true}
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Step 2"
        name="step2"
        enableskip={true}
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={2}
        index={2}
        title="Step 3"
        name="step3"
        enableskip={true}
      >
        <Text>Content of Step 3</Text>
      </WmWizardstep>,
    ];
    renderComponent({ children: steps });
    await timer(300);
    fireEvent.press(screen.getByText('Skip'));
    await waitFor(() => {
      expect(screen.getByText('Step 2')).toBeTruthy();
    });
    fireEvent.press(screen.getByText('Skip'));
    await waitFor(() => {
      expect(screen.getByText('Step 3')).toBeTruthy();
    });
    fireEvent.press(screen.getByText('Skip'));
  });

  it("should render the default 'Step Title' when title is not defined to wizard step", async () => {
    const steps = [
      <WmWizardstep {...wizardStepPropsObject} key={0} index={0} name="step1">
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep {...wizardStepPropsObject} key={1} index={1} name="step2">
        <Text>Content of Step 2</Text>
      </WmWizardstep>,
      <WmWizardstep {...wizardStepPropsObject} key={2} index={2} name="step3">
        <Text>Content of Step 3</Text>
      </WmWizardstep>,
    ];
    renderComponent({ children: steps });
    await waitFor(() => {
      expect(screen.getByText('Step Title')).toBeTruthy();
    });
  });

  it('should not render prev button when currentStep is less than 0', async () => {
    const ref = createRef();
    renderComponent({ ref, defaultstep: 'step3' });
    await timer(300);

    fireEvent.press(screen.getByText(defaultProps.previousbtnlabel));
    await waitFor(() => {
      expect(screen.getByText('Step 2')).toBeTruthy();
    });
    fireEvent.press(screen.getByText(defaultProps.previousbtnlabel));
    await waitFor(() => {
      expect(screen.getByText('Step 1')).toBeTruthy();
    });
    expect(screen.queryByText(defaultProps.previousbtnlabel)).toBeFalsy();
  });

  it('should not render next button when current step exceeds the the steps length', async () => {
    const ref = createRef();
    renderComponent({ ref, defaultstep: 'step1' });
    await timer(300);

    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      expect(screen.getByText('Step 2')).toBeTruthy();
    });
    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      expect(screen.getByText('Step 3')).toBeTruthy();
    });
    expect(screen.queryByText(defaultProps.nextbtnlabel)).toBeFalsy();
  });

  it('should not update current step if invokeEventCallback returns false when next button is pressed', async () => {
    const invokeNextCBSpy = jest.spyOn(WmWizardstep.prototype, 'invokeNextCB');
    invokeNextCBSpy.mockReturnValue(false);
    renderComponent({ defaultstep: 'step1' });
    await timer(300);
    const setActiveSpy = jest.spyOn(WmWizardstep.prototype, 'setActive');
    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      expect(invokeNextCBSpy).toHaveBeenCalled();
      expect(setActiveSpy).not.toHaveBeenCalled();
    });
  });

  it('should not update current step if invokeEventCallback returns false when previous button is pressed', async () => {
    const invokePrevCBSpy = jest.spyOn(WmWizardstep.prototype, 'invokePrevCB');
    invokePrevCBSpy.mockReturnValue(false);
    renderComponent({ defaultstep: 'step2' });
    await timer(300);
    fireEvent.press(screen.getByText(defaultProps.previousbtnlabel));
    await waitFor(() => {
      expect(invokePrevCBSpy).toHaveBeenCalled();
    });
  });

  it('should not invoke onSkip callback if current step blocks it', async () => {
    const steps = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        name="step1"
        enableskip={true}
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Step 2"
        name="step2"
        enableskip={true}
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={2}
        index={2}
        title="Step 3"
        name="step3"
        enableskip={true}
      >
        <Text>Content of Step 3</Text>
      </WmWizardstep>,
    ];

    const invokeNextCBSpy = jest.spyOn(WmWizardstep.prototype, 'invokeNextCB');
    invokeNextCBSpy.mockReturnValue(false);
    renderComponent({ children: steps });
    await timer(300);
    fireEvent.press(screen.getByText('Next'));
    const invokeSkipCBSpy = jest.spyOn(WmWizardstep.prototype, 'invokeSkipCB');
    await waitFor(() => {
      expect(invokeNextCBSpy).toHaveBeenCalled();
    });
  });

  it('should have connector of second last step having width 50% when last connector show prop is false', async () => {
    const steps = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        name="step1"
        enableskip={true}
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Step 2"
        name="step2"
        enableskip={true}
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={2}
        index={2}
        title="Step 3"
        name="step3"
        enableskip={true}
      >
      <Text>Content of Step 3</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={3}
        index={3}
        title="Step 4"
        name="step4"
        enableskip={true}
      >
      <Text>Content of Step 4</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={4}
        index={4}
        title="Step 5"
        name="step5"
        enableskip={true}
        show={false}
      >
      <Text>Content of Step 5</Text>
      </WmWizardstep>,
    ];

    const stepConnectorWidthMock = jest.spyOn(WmWizard.prototype, 'stepConnectorWidth');
    renderComponent({ children: steps });

    await waitFor(() => {
      expect(stepConnectorWidthMock).toHaveNthReturnedWith(1,'50%') // 1st step
      expect(stepConnectorWidthMock).toHaveNthReturnedWith(4,'50%') // Second last step
      expect(stepConnectorWidthMock).toHaveNthReturnedWith(5,'50%') // Last step
    })
  });

  test('stepConnectorWidth should return 50% and 100%, when steps are first or last and steps in between respectively ', async () => {
    const steps = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        name="step1"
        enableskip={true}
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Step 2"
        name="step2"
        enableskip={true}
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={2}
        index={2}
        title="Step 3"
        name="step3"
        enableskip={true}
      >
      <Text>Content of Step 3</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={3}
        index={3}
        title="Step 4"
        name="step4"
        enableskip={true}
      >
      <Text>Content of Step 4</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={4}
        index={4}
        title="Step 5"
        name="step5"
        enableskip={true}
        show={true}
      >
      <Text>Content of Step 5</Text>
      </WmWizardstep>,
    ];
    
    const customRef = createRef<WmWizard>();
    const stepConnectorWidthMock = jest.spyOn(WmWizard.prototype, 'stepConnectorWidth');
    renderComponent({ children: steps, ref: customRef });

    await timer();


    await waitFor(() => {
      expect(stepConnectorWidthMock).toHaveNthReturnedWith(1,'50%') 
      expect(stepConnectorWidthMock).toHaveNthReturnedWith(2,'100%')
      expect(stepConnectorWidthMock).toHaveNthReturnedWith(3,'100%')
      expect(stepConnectorWidthMock).toHaveNthReturnedWith(4,'100%')
      expect(stepConnectorWidthMock).toHaveNthReturnedWith(5,'50%')
    })
  })

  test('render skeleton if showskeleton is true and showskeletonchildren is false', async () => {
    const renderSkeletonSpy = jest.spyOn(WmWizard.prototype, 'renderSkeleton');

    const tree = renderComponent({
      showskeleton: true,
      showskeletonchildren: false,
    });
    expect(screen).toMatchSnapshot();

    expect(renderSkeletonSpy).toHaveBeenCalled();
    renderSkeletonSpy.mockRestore();
  });

  xit('render skeleton if showskeleton is true and showskeletonchildren is true', async () => {
    const renderSkeletonSpy = jest.spyOn(WmWizard.prototype, 'renderSkeleton');

    const tree = renderComponent({
      showskeleton: true,
      showskeletonchildren: true,
    });
    expect(screen).toMatchSnapshot();

    expect(renderSkeletonSpy).toHaveBeenCalled();
    const viewElement = tree.root;
    expect(viewElement.props.style.backgroundColor).toBe('#eeeeee');
    expect(viewElement.props.children[0].props.style).toContainEqual({
      opacity: 0,
    });
    renderSkeletonSpy.mockRestore();
  });

  it('should render step subtitle when provided', async () => {
    const stepsWithSubtitle = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        subtitle="First step subtitle"
        name="step1"
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Step 2"
        subtitle="Second step subtitle"
        name="step2"
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>
    ];

    const props = {
      ...defaultProps,
      children: stepsWithSubtitle
    };

    renderComponent(props);
    await timer(300);

    await waitFor(() => {
      expect(screen.getByText('First step subtitle')).toBeTruthy();
    });

    fireEvent.press(screen.getByText(defaultProps.nextbtnlabel));
    await waitFor(() => {
      expect(screen.getByText('Second step subtitle')).toBeTruthy();
    });
  });

  it('should not break when subtitle is not provided', async () => {
    const stepsWithoutSubtitle = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        name="step1"
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>
    ];

    const props = {
      ...defaultProps,
      children: stepsWithoutSubtitle
    };

    const { queryByTestId } = renderComponent(props);
    await timer(300);

    await waitFor(() => {
      expect(queryByTestId('step1_subtitle')).toBeNull();
    });
  });

  it('should render vertical layout correctly', async () => {
    const tree = renderComponent({ classname: 'vertical' });
    await timer(300);
    
    expect(tree).toMatchSnapshot();
  });

  it('should show title and subtitle only for active step in vertical', async () => {
    const stepsWithTitles = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="First Step"
        subtitle="First subtitle"
        name="step1"
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Second Step"
        subtitle="Second subtitle"
        name="step2"
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>
    ];

    renderComponent({ 
      classname: 'vertical',
      children: stepsWithTitles 
    });
    await timer(300);

    await waitFor(() => {
      expect(screen.getByText('First Step')).toBeTruthy();
      expect(screen.getByText('First subtitle')).toBeTruthy();
    });
  });
  it('should render vertical connectors for vertical', async () => {
    const stepConnectorHeightMock = jest.spyOn(WmWizard.prototype, 'stepConnectorHeight');
    
    renderComponent({ classname: 'vertical' });
    await timer(300);

    await waitFor(() => {
      expect(stepConnectorHeightMock).toHaveBeenCalled();
    });
  });

  it('should show dots for inactive steps in vertical', async () => {
    const renderDotSpy = jest.spyOn(WmWizard.prototype, 'renderDot');
    
    renderComponent({ classname: 'vertical dottedstepper' });
    await timer(300);

    await waitFor(() => {
      expect(renderDotSpy).toHaveBeenCalled();
    });
  });

  it('should handle done action in vertical on last step', async () => {
    const invokeEventCallbackMock = jest.spyOn(
      WmWizard.prototype,
      'invokeEventCallback'
    );
    
    renderComponent({ 
      classname: 'vertical',
      defaultstep: 'step3' 
    });
    await timer(300);

    fireEvent.press(screen.getByText('Done'));
    
    await waitFor(() => {
      expect(invokeEventCallbackMock).toHaveBeenCalledWith(
        'onDone',
        expect.anything()
      );
    });
  });

  it('should use vertical layout for vertical', async () => {
    const tree = renderComponent({ classname: 'vertical' });
    await timer(300);
    
    expect(tree).toMatchSnapshot();
  });

  it('should apply correct styling for vertical stepTitleWrapper', async () => {
    renderComponent({ classname: 'vertical' });
    await timer(300);

    const titleWrapperComponents = screen.UNSAFE_getAllByType(View).filter(comp =>
      comp.props.style && 
      (comp.props.style.marginLeft === 12 || 
       (Array.isArray(comp.props.style) && 
        comp.props.style.some(style => style && style.marginLeft === 12)))
    );

    expect(titleWrapperComponents.length).toBeGreaterThan(0);
  });

<<<<<<< HEAD
  test('on-load event should have correct index when pressed next or previous betton', async () => {
    const steps = [
      <WmWizardstep
        {...wizardStepPropsObject}
        key={0}
        index={0}
        title="Step 1"
        name="step1"
        enableskip={true}
      >
        <Text>Content of Step 1</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={1}
        index={1}
        title="Step 2"
        name="step2"
        enableskip={true}
      >
        <Text>Content of Step 2</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={2}
        index={2}
        title="Step 3"
        name="step3"
        enableskip={true}
      >
      <Text>Content of Step 3</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={3}
        index={3}
        title="Step 4"
        name="step4"
        enableskip={true}
        show={true}
      >
      <Text>Content of Step 4</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={4}
        index={4}
        title="Step 5"
        name="step5"
        enableskip={true}
        show={true}
      >
      <Text>Content of Step 5</Text>
      </WmWizardstep>,
      <WmWizardstep
        {...wizardStepPropsObject}
        key={5}
        index={5}
        title="Step 6"
        name="step6"
        enableskip={true}
        show={true}
      >
      <Text>Content of Step 6</Text>
      </WmWizardstep>,
    ];
    
    const customRef = createRef<WmWizard>();
    renderComponent({ children: steps, ref: customRef });
    await timer();

    const invokeEventCallbackMock = jest.spyOn(WmWizard.prototype, 'invokeEventCallback');

    const nextButton = screen.getByTestId('test_wizard_nextbtn_a');
    fireEvent(nextButton, 'press');
    await timer();
    fireEvent(nextButton, 'press');
    await timer();
    fireEvent(nextButton, 'press');
    await timer();

    await waitFor(() => {
      expect(customRef.current?.state.currentStep).toBe(3);
      expect(invokeEventCallbackMock).toHaveBeenCalledWith('onLoad', [expect.anything(), 3])
    })
  })
=======
  it('should show titles for all steps when showalltitles is true', async () => {
    const steps = [
      <WmWizardstep {...wizardStepPropsObject} key={0} index={0} title="Step 1" subtitle="First step" name="step1" />,
      <WmWizardstep {...wizardStepPropsObject} key={1} index={1} title="Step 2" subtitle="Second step" name="step2" />,
      <WmWizardstep {...wizardStepPropsObject} key={2} index={2} title="Step 3" subtitle="Third step" name="step3" />
    ];
    renderComponent({ showalltitles: true, children: steps });

    await timer(300);

    expect(screen.getByText('Step 1')).toBeTruthy();
    expect(screen.getByText('Step 2')).toBeTruthy();
    expect(screen.getByText('Step 3')).toBeTruthy();
  });

  it('should show titles only for active step when showalltitles is false', async () => {
    const steps = [
      <WmWizardstep {...wizardStepPropsObject} key={0} index={0} title="Step 1" subtitle="First step" name="step1" />,
      <WmWizardstep {...wizardStepPropsObject} key={1} index={1} title="Step 2" subtitle="Second step" name="step2" />,
      <WmWizardstep {...wizardStepPropsObject} key={2} index={2} title="Step 3" subtitle="Third step" name="step3" />
    ];
    renderComponent({ showalltitles: false, children: steps });

    await timer(300);

    expect(screen.getByText('Step 1')).toBeTruthy();
    expect(screen.queryByText('Step 2')).toBeNull();
    expect(screen.queryByText('Step 3')).toBeNull();
  });
>>>>>>> dbc99240 (WMS-29088: exposed a new prop to show titles for all steps)
});
