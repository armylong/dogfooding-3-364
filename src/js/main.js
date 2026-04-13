/**
 * main.js - 游戏入口模块
 *
 * 职责：
 * - 初始化游戏实例
 * - 处理页面加载和卸载事件
 * - 作为应用程序的启动点
 */

import { Game } from './Game.js';

// 游戏实例
let game = null;

/**
 * 初始化游戏
 */
function init() {
    const canvas = document.getElementById('gameCanvas');

    if (!canvas) {
        console.error('找不到游戏画布元素 #gameCanvas');
        return;
    }

    // 创建游戏实例
    game = new Game(canvas);

    // 初始化游戏
    game.init();

    console.log('贪吃蛇游戏已初始化，按空格键开始游戏');
}

/**
 * 清理资源
 */
function cleanup() {
    if (game) {
        game.destroy();
        game = null;
    }
}

// 页面加载完成后初始化游戏
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    // DOM 已加载完成
    init();
}

// 页面卸载时清理资源
window.addEventListener('beforeunload', cleanup);

// 处理页面可见性变化（切换标签页时暂停/恢复，可选功能）
document.addEventListener('visibilitychange', () => {
    // 可以在这里添加暂停逻辑
    console.log('页面可见性:', document.visibilityState);
});
