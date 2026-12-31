// Does the work of wrap.js beside the page, so that nothing stands still. One message in, one or more out, with the same number.
importScripts("/wrap.js");
const pause = () => new Promise(ok => setTimeout(ok));
const DO = {
  cut: ({ img, cut }) => Wrap.cutOut(img, cut),
  ready: ({ img, points, cut }) => Wrap.ready(img, points, cut),
  // The front first, then the other sides. In between, something newer may come.
  async wrap({ p, back, m, pic, deep }, tell) {
    const job = Wrap.start(p, back, m, pic, deep);
    Wrap.side(job, 0);
    tell({ front: Wrap.frontOf(job), width: job.img.width, height: job.img.height, box: job.s.box });
    for (let i = 1; i < 12; i++) {
      await pause();
      Wrap.side(job, i);
    }
    return { pic: job.img, deep: Wrap.deepOf(job) };
  },
};
onmessage = async ({ data: { id, what, ...given } }) => {
  try {
    const result = await DO[what](given, step => postMessage({ id, step }));
    postMessage({ id, result });
  } catch (e) {
    postMessage({ id, error: String(e?.message ?? e) });
  }
};
