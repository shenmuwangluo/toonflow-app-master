<template>
  <span class="modelLabel">
    <modelIcon v-if="modelId && modelIcon" :model="modelId" aria-hidden="true" />
    <span class="labelText">{{ label }}</span>
    <el-tag v-if="providerId?.toLowerCase() === 'toonflow'" class="officialTag" type="info" size="small" effect="plain">官方</el-tag>
    <el-tooltip v-if="descriptionLines.length" placement="right-start" :enterable="true" :showArrow="false" :hideAfter="0" popperClass="modelDescriptionPopper">
      <template #content>
        <div class="modelDescription">
          <p v-for="(line, lineIndex) in descriptionLines" :key="lineIndex">
            <template v-for="(part, partIndex) in line" :key="partIndex">
              <a v-if="part.url" :href="part.url" target="_blank" rel="noopener noreferrer" @click.stop>{{ part.text }}</a>
              <span v-else>{{ part.text }}</span>
            </template>
          </p>
        </div>
      </template>
      <icon-info-circle class="descriptionIcon" :size="14" aria-hidden="true" @click.stop />
    </el-tooltip>
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ElTag, ElTooltip } from "element-plus";
import { IconInfoCircle } from "@tabler/icons-vue";
import * as modelIcons from "@toonflow/model-icons";

const props = defineProps<{ label: string; providerId?: string; modelId?: string; description?: string }>();
// ACT: 只把 http(s) 链接拆成可点击片段，其余按纯文本渲染，不注入 HTML。
const descriptionLines = computed(() => {
  const text = (props.description ?? "").trim();
  if (!text) return [];
  // 保留行内空行以维持换行，但每行只拆出 http(s) 链接片段。
  return text.split(/\r?\n/).map(line => line.split(/(https?:\/\/[^\s]+)/g).filter(Boolean)
    .map(part => (/^https?:\/\//.test(part) ? { text: part, url: part } : { text: part })));
});
// ACT: 旧宿主缺少图标模块时保留文字标签，不让装饰图标阻断节点运行。
const modelIcon = modelIcons?.modelIcon;
</script>

<style scoped lang="scss">
.modelLabel {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-width: 0;
  vertical-align: middle;

  .labelText {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .descriptionIcon {
    flex-shrink: 0;
    margin-left: auto;
    color: var(--el-text-color-placeholder);
    cursor: help;
    transition: color 120ms ease;

    &:hover {
      color: var(--el-color-primary);
    }
  }

  .officialTag {
    flex-shrink: 0;
    height: 16px;
    padding: 0 4px;
    border-color: var(--el-border-color-lighter);
    background: transparent;
    color: var(--el-text-color-secondary);
    font-size: 11px;
    font-weight: 400;
  }
}

/* 说明弹层传送到 body，需全局样式；保留换行并自动折行。 */
/* 覆盖 tooltip 默认的反色背景，跟随当前深浅主题，与下拉菜单一致。 */
:global(.el-popper.modelDescriptionPopper) {
  max-width: 300px;
  padding: 10px 12px;
  background: var(--el-bg-color-overlay);
  border: 1px solid var(--el-border-color-light);
  box-shadow: var(--el-box-shadow-light);
  color: var(--el-text-color-primary);

  .modelDescription {
    max-height: 240px;
    overflow: auto;
    font-size: 12px;
    line-height: 1.7;
    color: var(--el-text-color-regular);
    white-space: pre-wrap;
    overflow-wrap: anywhere;

    p {
      margin: 0;
      min-height: 0.6em;
    }
  }
}

/* 链接不加下划线，悬停时才提示可点；用完整路径避免 scoped 嵌套被压平。 */
:global(.modelDescriptionPopper .modelDescription a) {
  color: var(--el-color-primary);
  text-decoration: none;
  border-bottom: 0;
}

:global(.modelDescriptionPopper .modelDescription a:hover) {
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
