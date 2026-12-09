<template>
  <div class="about">
    <div class="brand">
      <div class="brandInfo">
        <h3>魏翔-短视频</h3>
        <div class="brandMeta">
          <span v-if="currentVersion">v{{ currentVersion }}</span>
          <el-tag v-if="clientBuild?.channel" type="info" size="small" round>{{ clientBuild.channel }}</el-tag>
        </div>
      </div>
    </div>

    <el-card class="infoCard repositoryCard" shadow="never">
      <a class="repositoryLink" :href="repositoryUrl" target="_blank" rel="noopener noreferrer" aria-label="GitHub 仓库：HBAI-Ltd/Toonflow-app">
        <icon-brand-github class="repositoryIcon" :size="22" aria-hidden="true" />
        <div class="repositoryInfo">
          <span class="repositoryTitle">GitHub 仓库</span>
        </div>
        <icon-external-link class="externalIcon" :size="16" aria-hidden="true" />
      </a>
    </el-card>

    <el-card class="infoCard" shadow="never">
      <div class="cardHeader">
        <div class="cardLabel">
          <icon-brand-wechat :size="20" aria-hidden="true" />
          <span>微信交流群</span>
        </div>
        <el-popover trigger="click" placement="top" title="微信扫码加入交流群" :width="196">
          <template #reference>
            <el-button size="small" :icon="IconQrcode">展示二维码</el-button>
          </template>
          <q-r-code
            :value="communityUrl"
            :size="168"
            type="svg"
            color="#000000"
            bgColor="#ffffff"
            borderless
            role="img"
            aria-label="Toonflow 交流群二维码" />
          <div class="tips">
            Toonflow 是为爱发电的开源项目。欢迎文明交流、友善反馈；回复可能需要一些时间，请避免责问或命令式沟通，感谢你的理解与尊重。
          </div>
        </el-popover>
      </div>
    </el-card>

    <el-card class="infoCard" shadow="never">
      <div class="cardHeader">
        <div class="cardLabel">
          <icon-shield-lock :size="20" aria-hidden="true" />
          <span>隐私</span>
        </div>
        <el-button size="small" aria-haspopup="dialog" @click="privacyVisible = true">查看</el-button>
      </div>
    </el-card>

    <el-dialog v-model="privacyVisible" title="隐私" width="min(660px, calc(100vw - 32px))" alignCenter appendToBody destroyOnClose>
      <privacy />
    </el-dialog>

  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, onBeforeUnmount, ref } from "vue";
import axios from "axios";
import { actualPlatform } from "@/lib/platform";
import { QRCode } from "tdesign-vue-next";
import { IconBrandGithub, IconExternalLink, IconBrandWechat, IconQrcode } from "@tabler/icons-vue";

const privacy = defineAsyncComponent(() => import("./privacy.vue"));
const repositoryUrl = "https://github.com/HBAI-Ltd/Toonflow-app";
const communityUrl = "https://work.weixin.qq.com/u/vc66e4c7f8432af0d8?v=5.0.13.84802&bb=c03c3ad130";
const clientBuild = ref<{ version: string; channel: string }>();
const currentVersion = computed(() => actualPlatform.isDesktop && actualPlatform.isRemoteConnection
  ? clientBuild.value?.version || "" : import.meta.env.appVersion);
const privacyVisible = ref(false);
const controller = new AbortController();

onMounted(async () => {
  if (!actualPlatform.isDesktop || !actualPlatform.isRemoteConnection) return;
  try {
    const { data } = await axios.get<{ data: { version: string; channel: string } }>("/api/desktop/update", { signal: controller.signal, timeout: 10000 });
    clientBuild.value = data.data;
  } catch {
    // ACT: 远程页面的构建版本读取失败不阻塞关于页。
  }
});
onBeforeUnmount(() => controller.abort());
</script>

<style lang="scss" scoped>
.about {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .brand {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 4px 0 12px;

    .brandInfo {
      min-width: 0;

      h3 {
        margin: 0 0 8px;
        color: var(--el-text-color-primary);
        font-size: 20px;
        font-weight: 600;
      }

      .brandMeta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        color: var(--el-text-color-secondary);
        font-size: 12px;
      }
    }
  }

  .infoCard {
    min-width: 0;
    border-radius: calc(var(--ui-radius) * 1);

    :deep(.el-card__body) {
      padding: 14px;
    }

    .cardHeader {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;

      .cardLabel {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--el-text-color-primary);
        font-size: 14px;
        font-weight: 600;
      }
    }

    &.repositoryCard {
      transition: border-color 0.2s;

      :deep(.el-card__body) {
        padding: 0;
      }
      &:hover {
        border-color: var(--el-border-color-darker);
      }

      .repositoryLink {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px;
        color: var(--el-text-color-primary);
        text-decoration: none;

        &:focus-visible {
          outline: 2px solid var(--el-color-primary);
          outline-offset: -2px;
          border-radius: calc(var(--ui-radius) * 1);
        }

        .repositoryIcon,
        .externalIcon {
          flex-shrink: 0;
        }
        .externalIcon {
          color: var(--el-text-color-secondary);
        }

        .repositoryInfo {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 6px;
          min-width: 0;

          .repositoryTitle {
            font-size: 14px;
            font-weight: 600;
          }
        }
      }
    }
  }
}

.tips {
  margin: 0;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 1.7;
}
</style>
