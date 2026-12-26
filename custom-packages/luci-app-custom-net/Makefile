include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-custom-net
PKG_VERSION:=1.0.0
PKG_RELEASE:=1
PKG_ARCH:=all

LUCI_TITLE:=TuwfanWrt Custom WISP & MikroTik Management UI
LUCI_DESCRIPTION:=Lightweight modern Arabic/English LuCI interface with Quick Setup Wizard, Live Alignment Tool, Connected Clients, Diagnostics, and MikroTik integration.
LUCI_DEPENDS:=+luci-base +rpcd +iwinfo
LUCI_PKGARCH:=all

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
