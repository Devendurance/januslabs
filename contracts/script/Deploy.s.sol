// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script, console} from "forge-std/Script.sol";
import {JanusGate} from "../src/JanusGate.sol";
import {JanusProxy} from "../src/JanusProxy.sol";
import {MockjUSD} from "../src/demo/MockjUSD.sol";
import {LendingVaultV1} from "../src/demo/LendingVaultV1.sol";
import {LendingVaultV2} from "../src/demo/LendingVaultV2.sol";
import {LendingVaultV2Drain} from "../src/demo/LendingVaultV2Drain.sol";
import {JanusDemoMultisig} from "../src/demo/JanusDemoMultisig.sol";

/// @notice Deploys the full JanusLabs demo on Diana. Both guardian accounts must
///         already have a registered ML-DSA-87 key with proof of possession.
/// @dev Run with:
///   forge script script/Deploy.s.sol --rpc-url qorechain_testnet \
///     --private-key $DEPLOYER_KEY --broadcast
contract Deploy is Script {
    function run() external {
        address guardian = vm.envAddress("GUARDIAN_ADDRESS");
        bytes32 guardianKeyHash = vm.envBytes32("GUARDIAN_KEY_HASH");
        address recoveryGuardian = vm.envAddress("RECOVERY_GUARDIAN_ADDRESS");
        bytes32 recoveryKeyHash = vm.envBytes32("RECOVERY_GUARDIAN_KEY_HASH");
        address[3] memory owners =
            [vm.envAddress("MULTISIG_OWNER_A"), vm.envAddress("MULTISIG_OWNER_B"), vm.envAddress("MULTISIG_OWNER_C")];
        address drainAttacker = vm.envOr("DRAIN_ATTACKER_ADDRESS", address(0xBAD));

        uint64 upgradeDelay = uint64(vm.envOr("JANUS_UPGRADE_DELAY", uint256(120)));
        uint64 rotationDelay = uint64(vm.envOr("JANUS_ROTATION_DELAY", uint256(180)));
        uint64 recoveryDelay = uint64(vm.envOr("JANUS_RECOVERY_DELAY", uint256(300)));
        uint64 maxTtl = uint64(vm.envOr("JANUS_MAX_TTL", uint256(1 days)));

        vm.startBroadcast();

        JanusDemoMultisig multisig = new JanusDemoMultisig(owners);
        JanusGate gate = new JanusGate(
            address(multisig),
            guardian,
            guardianKeyHash,
            recoveryGuardian,
            recoveryKeyHash,
            upgradeDelay,
            rotationDelay,
            recoveryDelay,
            maxTtl
        );

        MockjUSD token = new MockjUSD(1_000_000 ether);
        LendingVaultV1 v1 = new LendingVaultV1();
        JanusProxy proxy =
            new JanusProxy(address(gate), address(v1), abi.encodeCall(LendingVaultV1.initialize, (address(token))));
        gate.addProxy(address(proxy));

        LendingVaultV2 v2 = new LendingVaultV2();
        LendingVaultV2Drain drain = new LendingVaultV2Drain(drainAttacker);

        vm.stopBroadcast();

        console.log("chainId", block.chainid);
        console.log("multisig", address(multisig));
        console.log("gate", address(gate));
        console.log("token", address(token));
        console.log("vaultV1", address(v1));
        console.log("proxy", address(proxy));
        console.log("vaultV2", address(v2));
        console.log("vaultV2Drain", address(drain));
        console.log("guardian", guardian);
        console.log("recoveryGuardian", recoveryGuardian);

        string memory json = "deployment";
        vm.serializeUint(json, "chainId", block.chainid);
        vm.serializeAddress(json, "multisig", address(multisig));
        vm.serializeAddress(json, "gate", address(gate));
        vm.serializeAddress(json, "token", address(token));
        vm.serializeAddress(json, "vaultV1", address(v1));
        vm.serializeAddress(json, "proxy", address(proxy));
        vm.serializeAddress(json, "vaultV2", address(v2));
        vm.serializeAddress(json, "vaultV2Drain", address(drain));
        vm.serializeAddress(json, "guardian", guardian);
        vm.serializeBytes32(json, "guardianKeyHash", guardianKeyHash);
        vm.serializeAddress(json, "recoveryGuardian", recoveryGuardian);
        vm.serializeBytes32(json, "recoveryGuardianKeyHash", recoveryKeyHash);
        vm.serializeAddress(json, "multisigOwnerA", owners[0]);
        vm.serializeAddress(json, "multisigOwnerB", owners[1]);
        string memory out = vm.serializeAddress(json, "multisigOwnerC", owners[2]);
        vm.writeJson(out, string.concat(vm.projectRoot(), "/deployments/diana.json"));
    }
}
