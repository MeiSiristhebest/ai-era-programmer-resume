/**
 * AI 时代现代化程序员简历工作台 — 纯函数排版收敛求解器 (Pure Layout Solver Core)
 *
 * 架构规范：
 * 1. 绝对纯函数：无 DOM 操作、无 window 引用、无全局状态依赖。
 * 2. 拒绝伪 Mock：核心算法可直接在 Node.js / 单元测试中 100% 确定性运行。
 * 3. 几何预算驱动：输入当前测量高度与目标高度，输出无损收敛决策包。
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LayoutSolver = factory();
  }
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  /**
   * 纯数学估算溢出行数
   * @param {number} overflowPx - 溢出像素 (px)
   * @param {number} baselineLineHeight - 单行估算基准高度 (px)
   * @returns {number} 预估溢出行数（至少 1 行）
   */
  function estimateOverflowLines(overflowPx, baselineLineHeight = 18) {
    if (overflowPx <= 0) return 0;
    const safeBase = baselineLineHeight > 0 ? baselineLineHeight : 18;
    return Math.max(1, Math.ceil(overflowPx / safeBase));
  }

  /**
   * 计算 A4 单页容量与雷达状态（纯数据输出）
   * @param {number} actualHeightPx - 实际内容高度 (px)
   * @param {number} targetHeightPx - A4 物理目标高度 (px)
   * @returns {{ percentage: number, overflowPx: number, status: 'loose'|'optimal'|'overflow', statusText: string }}
   */
  function calculateFillRadar(actualHeightPx, targetHeightPx) {
    if (!targetHeightPx || targetHeightPx <= 0) {
      return { percentage: 0, overflowPx: 0, status: 'loose', statusText: '0% 未知' };
    }

    const pct = Math.round((actualHeightPx / targetHeightPx) * 100);
    const overflow = actualHeightPx - targetHeightPx;

    if (overflow > 1) {
      return {
        percentage: pct,
        overflowPx: Math.round(overflow),
        status: 'overflow',
        statusText: `+${Math.round(overflow)}px`
      };
    } else if (pct >= 88) {
      return {
        percentage: pct,
        overflowPx: 0,
        status: 'optimal',
        statusText: `${pct}%`
      };
    } else {
      return {
        percentage: pct,
        overflowPx: 0,
        status: 'loose',
        statusText: `${pct}%`
      };
    }
  }

  /**
   * 纯函数决策：在无需反复触发浏览器回流的前提下，结合历史高度与梯队模型给出收敛建议
   * @param {number} currentHeight - 当前渲染物理高度
   * @param {number} targetHeight  - A4 单页目标物理高度 (如 1123px)
   * @param {Array} steps          - 调谐梯队数组
   * @returns {{ isOverflow: boolean, overflowPx: number, estimatedOverLines: number, recommendedStepIndex: number }}
   */
  function evaluateLayoutConvergence(currentHeight, targetHeight, steps) {
    const overflowPx = currentHeight - targetHeight;
    const isOverflow = overflowPx > 1;

    if (!isOverflow) {
      return {
        isOverflow: false,
        overflowPx: 0,
        estimatedOverLines: 0,
        recommendedStepIndex: 0
      };
    }

    const estimatedOverLines = estimateOverflowLines(overflowPx, 18);
    // 按溢出量分级预选最优梯度，避免暴力循环引发多次 Reflow
    let stepIndex = 0;
    if (overflowPx <= 20) {
      stepIndex = 1;
    } else if (overflowPx <= 50) {
      stepIndex = 2;
    } else if (overflowPx <= 90) {
      stepIndex = 3;
    } else if (overflowPx <= 140) {
      stepIndex = 4;
    } else if (overflowPx <= 200) {
      stepIndex = 5;
    } else {
      stepIndex = Math.min(steps.length - 1, 6);
    }

    return {
      isOverflow: true,
      overflowPx: Math.round(overflowPx),
      estimatedOverLines,
      recommendedStepIndex: Math.min(stepIndex, steps.length - 1)
    };
  }

  return Object.freeze({
    estimateOverflowLines,
    calculateFillRadar,
    evaluateLayoutConvergence
  });
});
