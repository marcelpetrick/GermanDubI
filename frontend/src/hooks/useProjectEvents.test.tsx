import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useProjectEvents } from './useProjectEvents';

class TestEventSource extends EventTarget {
  static instances: TestEventSource[] = [];

  readonly close = vi.fn();

  constructor(readonly url: string) {
    super();
    TestEventSource.instances.push(this);
  }

  send(kind: string, data: string) {
    this.dispatchEvent(new MessageEvent(kind, { data, lastEventId: '42' }));
  }
}

function renderEvents(projectId: string | null, active: boolean) {
  const client = new QueryClient();
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  const hook = renderHook(({ projectId, active }) => useProjectEvents(projectId, active), {
    initialProps: { projectId, active },
    wrapper,
  });

  return { ...hook, client };
}

describe('useProjectEvents', () => {
  beforeEach(() => {
    TestEventSource.instances = [];
    vi.stubGlobal('EventSource', TestEventSource);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('subscribes only to active projects and detaches the old listener on a project change', () => {
    const { rerender, result, unmount } = renderEvents(null, true);
    rerender({ projectId: 'first', active: false });
    expect(TestEventSource.instances).toHaveLength(0);

    rerender({ projectId: 'first', active: true });
    const first = TestEventSource.instances[0]!;
    expect(first.url).toMatch(/\/projects\/first\/events$/);

    rerender({ projectId: 'second', active: true });
    expect(first.close).toHaveBeenCalledOnce();
    act(() => {
      first.send('stage_started', '{}');
    });
    expect(result.current).toBeNull();

    const second = TestEventSource.instances[1]!;
    expect(second.url).toMatch(/\/projects\/second\/events$/);
    unmount();
    expect(second.close).toHaveBeenCalledOnce();
  });

  it('invalidates run and project queries for a progress event, even with malformed data', () => {
    const { client, result } = renderEvents('my-project', true);
    const run = ['run', 'my-project'];
    const project = ['project', 'my-project'];
    const segments = ['segments', 'my-project'];
    const otherRun = ['run', 'other-project'];

    for (const key of [run, project, segments, otherRun]) client.setQueryData(key, {});
    act(() => {
      TestEventSource.instances[0]!.send('stage_progress', 'bad JSON');
    });

    expect(result.current).toEqual({ kind: 'stage_progress', payload: {} });
    expect(client.getQueryState(run)?.isInvalidated).toBe(true);
    expect(client.getQueryState(project)?.isInvalidated).toBe(true);
    expect(client.getQueryState(segments)?.isInvalidated).toBe(false);
    expect(client.getQueryState(otherRun)?.isInvalidated).toBe(false);
  });

  it.each([
    'segments_ready',
    'translation_ready',
    'speech_ready',
    'fit_ready',
    'segment_edited',
    'segment_approved',
    'run_finished',
  ])('refreshes the segments and preserves the payload for %s', (kind) => {
    const { client, result } = renderEvents('my-project', true);
    const segments = ['segments', 'my-project'];
    client.setQueryData(segments, []);
    act(() => {
      TestEventSource.instances[0]!.send(kind, '{"segment":2}');
    });

    expect(client.getQueryState(segments)?.isInvalidated).toBe(true);
    expect(result.current).toEqual({ kind, payload: { segment: 2 } });
  });
});
